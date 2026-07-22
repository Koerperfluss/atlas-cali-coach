# Atlas — Modul-Katalog

**Version**: 1.0 | **Datum**: 2026-05-13

Die Architektur folgt einer **4-Schichten-Aufteilung**: Frontend → API → KI → Daten. Jede Schicht enthält klar abgegrenzte Module mit definierten Verantwortlichkeiten.

---

## 1. Frontend-Schicht (React Native / Expo)

| Modul | Verantwortung | Kern-Dependencies |
|-------|---------------|-------------------|
| **TabNavigator** | 3-Tab-Hauptnavigation: KI-Coach, Übungs-DB, Wissensarchiv | react-navigation |
| **AtlasCoachScreen** | Chat-UI + Form-Check-Upload, Plan-Anzeige | RN-Reanimated, Lottie |
| **UebungsDatenbankScreen** | Übungsliste, Filter, Detail-View, Editor | FlashList, RN-Video |
| **WissensArchivScreen** | Studien/Notizen/Pläne, Volltext-Search | RN-Search |
| **TrainingsLogbuch** | Session-Recorder: Set-Counter, RPE-Slider, Timer | RN-Reanimated |
| **ChatInterface** | Konversation, Streaming-Antwort, Quellen-Links | RN-MessageList |
| **VideoCapture_Player** | Kamera-Aufnahme + Video-Playback + Annotation-Overlay | expo-camera, RN-Video |
| **PlanBuilder** | Drag-and-Drop Erstellung von Trainingsplänen | RN-DraggableFlatList |
| **Dashboard_Charts** | Volumen-Verlauf, RPE-Trend, Streak-Visualisierung | Victory Native |

## 2. API-Schicht (FastAPI Python)

| Modul | Endpoint-Präfix | Verantwortung |
|-------|----------------|---------------|
| **AuthService** | `/auth/*` | Registration, Login, Token-Refresh, OAuth (Apple/Google) |
| **PlanAPI** | `/api/plans/*` | CRUD Trainingspläne + TrainingsTage + SetVorlagen |
| **LogbuchAPI** | `/api/sessions/*` | CRUD Sessions + LogEinträge, Aggregations (Volumen) |
| **UebungsAPI** | `/api/exercises/*` | CRUD Übungen, Filter, Progression-Verknüpfung |
| **WissensAPI** | `/api/knowledge/*` | CRUD WissensEinträge, Tag-Management, Semantic-Search |
| **FormAnalyseAPI** | `/api/formcheck/*` | Video-Upload, Analyse-Orchestrierung, Result-Retrieval |

**Cross-cutting**:
- `RateLimiter` (Redis-basiert): pro User/Endpoint
- `AuditLogger`: alle KI-Calls + DB-Mutationen
- `RequestValidator`: Pydantic-Schemas
- `ErrorBoundary`: einheitliche Error-Response (Problem-JSON)

## 3. KI-Schicht (Microservices)

| Modul | Tech | Verantwortung |
|-------|------|---------------|
| **Claude_API_Client** | Anthropic SDK | Coaching-Chat, Auto-Beschreibung, Progressionsempfehlung |
| **Vision_AI_MediaPipe** | MediaPipe + OpenCV | Pose-Estimation (33 Landmarks), Annotation-Overlay |
| **EmbeddingService** | OpenAI text-embedding-3-small | Wissens-Vektoren (1536d) für RAG |
| **ThumbnailExtractor** | yt-dlp + oEmbed | Auto-Thumbnail von YouTube/Instagram |
| **AutoBeschreibungGenerator** | Claude Haiku | Kurze Übungs-Beschreibung + Muskelgruppen-Tags |

**Cross-cutting**:
- `BudgetGuard`: Daily/Hourly-Limits pro User (analog V3-Crypto-Agent)
- `PromptCache`: Wiederverwendung identischer Prompts (Anthropic-Native-Caching)
- `RAGRetriever`: pgvector-Query mit Score-Threshold + Re-Ranking

## 4. Daten-Schicht

| Modul | Tech | Verantwortung |
|-------|------|---------------|
| **PostgreSQL_Supabase** | PostgreSQL 15 + Supabase | Relationale Hauptdaten (Users, Pläne, Sessions, Übungen) |
| **pgvector_Extension** | pgvector | Vector-Search für Wissensarchiv (cosine similarity) |
| **ObjectStorage** | Supabase Storage / S3 | Videos, Thumbnails, annotierte Outputs |
| **Redis_Cache** | Redis 7 | Session-Cache, Rate-Limit-State, KI-Prompt-Cache |

**RLS (Row-Level-Security)**:
- Jeder Athlet sieht nur eigene Sessions / Pläne / Videos
- Trainer sieht eigene + Athleten, denen er zugewiesen ist
- Wissensarchiv: per User privat oder global (Flag `ist_oeffentlich`)

## 5. Externe Services

| Modul | Provider | Verwendung |
|-------|----------|-----------|
| **YouTube_oEmbed** | youtube.com/oembed | Video-Metadaten, Thumbnail-URL |
| **Instagram_oEmbed** | graph.facebook.com | Instagram-Video-Metadaten |
| **Push_FCM_APNS** | Firebase / Apple Push | Streak-Reminder, Session-Erinnerung |
| **Sentry** | sentry.io | Crash- + Error-Monitoring |
| **PostHog** | posthog.com | Product-Analytics (DSGVO-konform self-hosted optional) |

---

## 6. Modul-Abhängigkeiten (Top-Level)

```
[Frontend Modules]
       │ HTTPS+JWT
       ▼
[AuthService] ──► [Redis_Cache]
       │
       ▼
[Plan/Logbuch/Uebungs/Wissens/FormAnalyse-APIs]
       │ SQL                  │ gRPC                  │ S3
       ▼                      ▼                       ▼
[PostgreSQL + pgvector]  [KI-Services]          [ObjectStorage]
                              │
                              ├──► Claude API (extern)
                              ├──► MediaPipe (extern)
                              └──► OpenAI Embeddings (extern)
```

## 7. Deployment-Topologie

- **Frontend**: TestFlight / Play Store Internal Track via EAS Build
- **API**: Docker auf Cloud Run (Auto-Scaling 0..N), Region eu-west
- **DB + Storage**: Supabase Managed (eu-central)
- **KI-Services**: Cloud Run (separater Container je Service) für Skalierbarkeit
- **Redis**: Upstash Serverless (Free-Tier reicht für V1)
- **CI/CD**: GitHub Actions → Container-Registry → Cloud Run Deploy
- **Monitoring**: Sentry + Cloud-Run-Metrics + Supabase-Dashboard
