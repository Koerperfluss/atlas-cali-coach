# Atlas — Schnittstellen-Spezifikation

**Version**: 1.0 | **Datum**: 2026-05-13

Definiert alle externen + internen Schnittstellen der Atlas-App. REST/HTTPS für Frontend↔API, gRPC für API↔KI-Services, S3 für Object-Storage, SQL für DB-Zugriff.

---

## 1. Public REST API (Frontend → Backend)

**Base URL**: `https://api.atlas.app/v1`
**Auth**: Bearer JWT in Header `Authorization`
**Content-Type**: `application/json`
**Versioning**: URL-Prefix `/v1`, `/v2` etc.

### 1.1 Auth

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/auth/register` | `{email, password, name}` | `{user_id, access_token, refresh_token}` |
| POST | `/auth/login` | `{email, password}` | `{access_token, refresh_token, expires_in}` |
| POST | `/auth/refresh` | `{refresh_token}` | `{access_token, expires_in}` |
| POST | `/auth/logout` | – | `204 No Content` |
| GET | `/auth/me` | – | `User` |

### 1.2 Pläne

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/api/plans` | – | `Plan[]` |
| POST | `/api/plans` | `{name, ziel, phase, ...}` | `Plan` |
| GET | `/api/plans/{id}` | – | `Plan` (mit TrainingsTage + Übungen) |
| PATCH | `/api/plans/{id}` | partial `Plan` | `Plan` |
| DELETE | `/api/plans/{id}` | – | `204` |
| GET | `/api/plans/{id}/today` | – | `TrainingsTag` |

### 1.3 Sessions / Logbuch

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/sessions` | `{plan_id, datum}` | `TrainingsSession` |
| GET | `/api/sessions` | `?from=&to=` | `TrainingsSession[]` |
| GET | `/api/sessions/{id}` | – | `TrainingsSession` (mit LogEinträge) |
| POST | `/api/sessions/{id}/log` | `LogEintrag` | `LogEintrag` |
| POST | `/api/sessions/{id}/finish` | – | `Zusammenfassung` |

### 1.4 Übungen

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/api/exercises` | `?kategorie=&muskel=&q=` | `Uebung[]` |
| POST | `/api/exercises` | `{video_url, ...}` | `Uebung` (mit Auto-Beschreibung) |
| GET | `/api/exercises/{id}` | – | `Uebung` |
| PATCH | `/api/exercises/{id}` | partial | `Uebung` |
| POST | `/api/exercises/{id}/progression` | `{progression_id}` | `Uebung` |

### 1.5 Wissensarchiv

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/api/knowledge` | `?typ=&tag=` | `WissensEintrag[]` |
| POST | `/api/knowledge` | `{typ, titel, inhalt, tags}` | `WissensEintrag` |
| GET | `/api/knowledge/search` | `?q=` (semantic) | `WissensEintrag[]` mit Scores |
| PATCH | `/api/knowledge/{id}` | partial | `WissensEintrag` |
| DELETE | `/api/knowledge/{id}` | – | `204` |

### 1.6 Form-Check

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/formcheck` | `multipart: video, uebung_id` | `{analyse_id, status: "pending"}` |
| GET | `/api/formcheck/{id}` | – | `FormAnalyse` (oder `status: "pending"`) |
| GET | `/api/formcheck` | `?uebung_id=` | `FormAnalyse[]` |

### 1.7 Coaching-Chat

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/chat` | `{message, session_context?}` | `{antwort, quellen: WissensEintrag[]}` |
| GET | `/api/chat/history` | `?limit=20` | `Message[]` |

**Streaming**: `POST /api/chat/stream` → SSE Event-Stream `data: <chunk>\n\n`

---

## 2. Interne Schnittstellen (Backend ↔ KI-Services)

**Protokoll**: gRPC (Protobuf) für Latenz-kritische Calls, REST für Async-Tasks.

### 2.1 Vision_AI Service (gRPC)

```protobuf
service VisionService {
  rpc DetectPose(VideoRequest) returns (PoseResult);
  rpc AnnotateVideo(AnnotationRequest) returns (AnnotationResult);
}

message VideoRequest {
  string video_url = 1;
  string uebung_id = 2;
}

message PoseResult {
  repeated Frame frames = 1;     // 30fps × Sekunden
  message Frame {
    int32 frame_idx = 1;
    repeated Keypoint keypoints = 2;  // 33 Landmarks
  }
  message Keypoint {
    string name = 1;             // z.B. "left_shoulder"
    float x = 2; float y = 3; float z = 4; float visibility = 5;
  }
}
```

### 2.2 Claude API Client (REST, intern wrapper)

- Verwendet offiziellen `anthropic` Python SDK
- Endpoints abstrahiert: `chat()`, `analyzeForm()`, `generatePlan()`
- Prompt-Caching: System-Prompt + RAG-Kontext werden via `cache_control` markiert
- Budget-Guard wie V3-Crypto-Agent: daily $/hourly Limits pro User

### 2.3 Embedding Service (REST)

```
POST /embed
Body: {"texts": ["string1", "string2"]}
Response: {"embeddings": [[1536 floats], [1536 floats]]}
```

---

## 3. Daten-Schnittstellen

### 3.1 PostgreSQL (Direkt, via Supabase Connection-Pooler)

- Connection-String: `postgresql://postgres:[PW]@db.[REGION].supabase.co:6543/postgres?pgbouncer=true`
- ORM: SQLAlchemy 2.0 (async)
- Connection-Pool: 10–50 connections per API-Instanz
- **RLS aktiv** auf allen User-Daten-Tabellen — Auth-JWT setzt `auth.uid()` → Filter automatisch

### 3.2 pgvector (Embedded in Supabase Postgres)

```sql
CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE wissens_eintrag ADD COLUMN embedding vector(1536);
CREATE INDEX ON wissens_eintrag USING hnsw (embedding vector_cosine_ops);

-- Semantic Search Query
SELECT id, titel, inhalt, 1 - (embedding <=> $1) AS similarity
FROM wissens_eintrag
WHERE user_id = $2 AND 1 - (embedding <=> $1) > 0.5
ORDER BY embedding <=> $1
LIMIT 10;
```

### 3.3 Object Storage (Supabase Storage / S3-API)

- Bucket-Struktur:
  - `atlas-videos/{user_id}/{date}/{uuid}.mp4`
  - `atlas-thumbnails/{exercise_id}.jpg`
  - `atlas-annotated/{form_analyse_id}.mp4`
- Pre-signed URLs (TTL 1 h) für Up- und Download
- DSGVO-Löschung: Object-Cleanup-Job auf User-Delete-Event

### 3.4 Redis Cache

- **Auth-Tokens**: `auth:refresh:{user_id}` (TTL 30 d)
- **Rate-Limit**: `ratelimit:{user_id}:{endpoint}` (TTL 60 s)
- **KI-Prompt-Cache**: `claude:cache:{hash}` (TTL 24 h)
- **Form-Check-Status**: `formcheck:{id}` (TTL 1 h)

---

## 4. Externe Schnittstellen

### 4.1 YouTube oEmbed

```
GET https://www.youtube.com/oembed?url={VIDEO_URL}&format=json
Response: {title, author_name, thumbnail_url, html, ...}
```

### 4.2 Instagram Graph API (oEmbed)

```
GET https://graph.facebook.com/v18.0/instagram_oembed?url={URL}&access_token={TOKEN}
Response: {thumbnail_url, title, ...}
```

### 4.3 Push Notifications

- **iOS**: APNs via Apple Push Notification service, Token in `User.apns_token`
- **Android**: FCM via Firebase Admin SDK, Token in `User.fcm_token`
- Trigger: Streak-Erinnerung (cron), Session-Reminder (Schedule), Trainer-Plan-Update

### 4.4 Anthropic Claude API

- Endpoint: `https://api.anthropic.com/v1/messages`
- Model: `claude-sonnet-4-20250514` (Coaching), `claude-haiku-4-5-20251001` (Auto-Beschreibung)
- Auth-Header: `x-api-key: $ANTHROPIC_API_KEY`
- **Prompt-Caching aktiv** für System-Prompt + RAG-Kontext (Cost-Reduktion bis 90%)

---

## 5. Schnittstellen-Standards

| Aspekt | Standard |
|--------|---------|
| Error-Format | Problem-JSON RFC 7807 (`{type, title, status, detail, instance}`) |
| Pagination | Cursor-basiert (`?cursor=&limit=20`), Links im Response-Header (RFC 5988) |
| Datum | ISO 8601 UTC (`2026-05-13T15:30:00Z`) |
| Geld | Cents als Integer (vermeidet Float-Probleme) |
| IDs | UUIDv7 (sortierbar nach Zeitstempel) |
| HTTP-Methoden | RESTful: GET / POST / PATCH / DELETE; PUT vermieden zugunsten PATCH |
| Compression | gzip / br auf Request UND Response |
| Logging | strukturiertes JSON mit `trace_id` für Distributed-Tracing |

---

## 6. Sicherheit

- **TLS 1.3** für alle externen Endpoints
- **mTLS** zwischen API ↔ KI-Services (Cloud Run Service-Identity)
- **OWASP Top-10 Mitigationen**: SQL-Injection durch ORM, XSS durch React-Encoding, CSRF durch SameSite-Cookies + JWT-Header
- **Rate Limiting**: 100 req/min pro User auf Public-API, 10 req/min auf KI-Endpoints
- **Audit-Log**: alle Mutationen + KI-Calls in dediziertes `audit_log`-Table (append-only)
