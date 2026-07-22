# Atlas — Datenfluss-Spezifikation

Detaillierte Beschreibung der wichtigsten Daten-Pipelines im System. Für jeden Flow: Trigger, beteiligte Komponenten, Zwischendaten, persistente Speicherorte.

---

## Flow 1: User-Login (App Cold-Boot)

```
[User tippt App-Icon]
        │
        ▼
[ExpoApp boot] → SecureStore lesen (JWT-RefreshToken?)
        │
        ├── kein Token  → LoginScreen
        │                       │
        │                       │ user inputs email + password
        │                       ▼
        │                  POST /auth/login
        │                       │
        │                       ▼
        │                  Supabase Auth verifiziert
        │                       │
        │                       ▼
        │                  Response: {access_token, refresh_token}
        │                       │
        │                       └── SecureStore.setItem("refresh_token")
        │
        └── Token vorhanden → POST /auth/refresh
                                  │
                                  ▼
                              new access_token (15 min TTL)
                                  │
                                  ▼
                              ZustandStore.setUser(user)
                                  │
                                  ▼
                              Navigation → DashboardScreen
                                  │
                                  ▼
                              GET /api/plans/current (parallel)
                              GET /api/sessions?limit=5 (parallel)
                              GET /auth/me (parallel)
                                  │
                                  ▼
                              UI rendert mit Daten
```

**Daten-Persistenz**:
- **SecureStore** (verschlüsselt auf Device): `refresh_token`
- **AsyncStorage** (unverschlüsselt): `user_id`, `last_synced_at`, UI-Settings
- **Zustand-Store** (RAM): `user`, `current_plan`, `current_session_state`

---

## Flow 2: Set loggen während Training

```
[User im TrainingsLogbuch, Set 1 fertig]
        │
        ▼
[Tippt "Speichern"]
        │
        ▼
[OptimisticUpdate]
   - Zustand-Store: aktuelles Set wird sofort visuell als "logged" markiert
   - User sieht keine Latenz
        │
        ▼
[Mutation an API]
   POST /api/sessions/{id}/log
   Body: { uebung_id, set_nummer, ist_reps, ist_rpe, timestamp }
        │
        ▼
[FastAPI Router empfängt]
   - JWT validieren → user_id extrahieren
   - Pydantic Schema validieren
   - RateLimit-Check (Redis)
        │
        ▼
[Service-Layer]
   - LogbuchService.create_entry(...)
     - SQLAlchemy INSERT in `log_eintraege`
     - RLS-Check: session.user_id == auth.user_id
   - SessionService.update_aggregates(session_id)
     - Berechnet gesamtvolumen += entry.reps * entry.gewicht
     - Updated `trainings_sessions` row
        │
        ▼
[Response]
   200 OK { log_eintrag_id, timestamp }
        │
        ▼
[Client]
   - React-Query Cache invalidieren: `sessions/{id}`
   - Bei Offline: optimistic update bleibt, sync später
        │
        ▼
[Hintergrund-Job: post-set]
   - Wenn Set 3 von 3 erreicht UND letzte Übung
   - Trigger: TrainingsSummaryJob (Celery)
     - AtlasKIService.recommend_progression(session_id)
       → Claude API Call mit historischem Kontext
     - Result in `training_sessions.ki_feedback`
     - Push-Notification: "Du hast XX kg gesamt bewegt — neue PR?"
```

---

## Flow 3: Form-Check (komplexester Datenfluss)

```
[User tippt "Form-Check"]
        │
        ▼
[FormCheckScreen]
   - Kamera-Permission anfragen (Expo Camera)
   - Übung wählen (modal Dropdown aus Cache)
        │
        ▼
[Recording starts]
   - expo-camera.recordAsync({maxDuration: 15})
   - Local-Recording in {document_dir}/{timestamp}.mp4 (~10 MB)
        │
        ▼
[Upload-Trigger]
   POST /api/formcheck (multipart/form-data)
   Header: Authorization: Bearer {jwt}
   Body: video=<binary>, uebung_id=<uuid>
        │
        ▼
[FastAPI - Stream-Upload]
   - Stream-Hash + Größen-Check (<50 MB)
   - SignedURL für Object-Storage erstellen
   - Stream-Forward zu Storage
        │
        ▼
[Object Storage (S3)]
   PUT atlas-videos/{user_id}/{date}/{uuid}.mp4
   Response: {video_url}
        │
        ▼
[FormAnalyseService startet async job]
   FormAnalyseService.analyze_async(video_url, uebung_id, user_id)
   → Celery Task ID: {task_id}
        │
        ▼
[Response an Frontend]
   202 Accepted
   { analyse_id, status: "pending", check_url: "/api/formcheck/{id}" }
        │
        ▼
[Frontend: Polling-Schleife]
   while (status == "pending"):
       wait 3s
       GET /api/formcheck/{id}
   - Zeigt Progress-Indicator
   - Bei "complete": rendert Result
        │
        ▼
[Celery-Worker (separate Cloud-Run-Instanz)]
   1. Video von Storage holen
   2. VisionAI: extract_pose(video_path)
      - MediaPipe Pose: 33 Landmarks × 30fps × Dauer = ~10.000 Datenpunkte
      - Output: keypoints[] JSON
   3. Berechne Gelenkwinkel
      - Per Frame: shoulder_angle, elbow_angle, hip_angle, knee_angle
      - Median + Std über alle Frames
   4. Berechne Symmetrie-Score
      - links_winkel vs rechts_winkel je Joint
      - Score = 1 - mean(|delta|/180)
   5. Claude API: generate_feedback
      - Input: gelenkwinkel, symmetrie_score, uebung_referenz (aus DB)
      - Prompt: "Athlet macht {uebung}. Gelenkwinkel: ... Symmetrie: ..."
      - Output: { coaching_text, verbesserungen[], form_score }
   6. Generiere annotiertes Video
      - OpenCV: zeichne Skelett + Winkel auf jeden Frame
      - Output: {timestamp}_annotated.mp4 (5-10 MB)
   7. Upload annotated zu Storage
   8. INSERT in `form_analysen`
   9. Set Redis: formcheck:{id}.status = "complete"
   10. (Optional) Push-Notification an User
        │
        ▼
[Frontend pollt wieder, sieht "complete"]
   - Lädt FormAnalyse-Daten
   - Zeigt Video-Player mit annotiertem Video
   - Score-Display (0-100)
   - Top-3 Verbesserungen als Cards
```

**Performance-Targets**:
- Upload: < 10s @ 4G (für 10 MB)
- Pose-Estimation: < 15s
- Claude-Call: < 5s
- Annotation: < 10s
- **Total: < 45s p95** (Requirement N-02)

---

## Flow 4: Coaching-Chat mit RAG

```
[User stellt Frage im Chat]
   "Wie progressiere ich von Pseudo-Planche zu Tucked-Planche?"
        │
        ▼
POST /api/chat
Body: { message, conversation_id?, current_plan_context? }
        │
        ▼
[ChatService]
   1. Embed user message → embeddings_query (1536d Vector)
   2. RAG-Retrieval aus pgvector
      SELECT *, 1 - (embedding <=> {embeddings_query}) AS sim
      FROM wissens_eintrag
      WHERE user_id IN (auth.uid(), public)
      ORDER BY embedding <=> {embeddings_query}
      LIMIT 5
   3. Get last 10 chat messages (kurze Historie)
   4. Get user context
      - aktueller Plan, letzte Session, Trainings-Streak
   5. Build prompt
      [System-Prompt mit Atlas-Persona]
      [RAG-Context: 5 Knowledge-Snippets mit Quellen]
      [User-Profile-Context]
      [Conversation-History letzte 10]
      [Current message]
        │
        ▼
[Anthropic API Call]
   POST https://api.anthropic.com/v1/messages
   Model: claude-sonnet-4-20250514
   Stream: true
   Cache-Control: aktive für System-Prompt + RAG (90% cost saving)
        │
        ▼
[Streaming Response]
   Server-Sent-Events (SSE) zum Client
   data: { token: "Pseudo-Planche" }
   data: { token: " kannst" }
   ...
        │
        ▼
[Client]
   - Token-für-Token Anzeige im Chat (typewriter-effect)
   - Bei Complete: speichere conversation_history
   - Quellen-Box zeigt 5 verwendete Wissens-Snippets
        │
        ▼
[Server: Persist]
   INSERT into chat_message (user_id, role, content, sources)
   Cost-Tracking in `audit_log`
```

---

## Flow 5: Übung via YouTube-Link hinzufügen

```
[User pasted YouTube-URL]
        │
        ▼
[Frontend - sofortige Validierung]
   - Regex check ob YouTube-URL
   - Auto-Preview-Card mit Spinner
        │
        ▼
POST /api/exercises
Body: { video_url: "https://youtu.be/abc123" }
        │
        ▼
[UebungsService]
   1. ThumbnailExtractor.extract(video_url)
      - YouTube oEmbed: GET https://youtube.com/oembed?url=...
      - Fallback: yt-dlp --get-thumbnail
      - thumbnail_url + title + author
   2. AutoBeschreibungGenerator.generate(thumbnail_url, title)
      - Claude Haiku Call
      - Prompt: "Welche Calisthenics-Übung ist im Bild zu sehen?
                 Titel: {title}. Gib zurück: name, kategorie, muskelgruppen, schwierigkeit, cues[]"
      - Output: structured JSON
   3. INSERT in `uebungen`
      - id (uuid), name, kategorie, muskelgruppen[], video_url, thumbnail_url, coaching_cues[], schwierigkeit
      - user_id = auth.uid() (private bis User explizit teilt)
        │
        ▼
[Response]
   201 Created
   { uebung: { id, name, kategorie, ... } }
        │
        ▼
[Frontend]
   - Zeigt komplettes Übungs-Card
   - User kann Bearbeiten oder direkt in Plan einfügen
```

---

## Datenfluss-Übersicht (Sequenz)

```
Frontend ──HTTP─→ API Gateway ──┬─→ FastAPI Workers ──┬─→ PostgreSQL (Hauptdaten)
                                │                      ├─→ pgvector (Embeddings)
                                │                      ├─→ Redis (Cache/Queue)
                                │                      ├─→ Object Storage (Videos)
                                │                      └─→ Externe APIs
                                │                            ├─→ Claude (Anthropic)
                                │                            ├─→ OpenAI Embeddings
                                │                            └─→ YouTube/Instagram oEmbed
                                │
                                └─→ Celery Workers ──→ MediaPipe (Pose) + OpenCV (Video)
```

**Wichtige Regel**: Frontend redet **nur** mit der API. KEINE direkten DB-/Storage-Zugriffe vom Mobile-Client. So bleibt Security + RLS zentral durchsetzbar.
