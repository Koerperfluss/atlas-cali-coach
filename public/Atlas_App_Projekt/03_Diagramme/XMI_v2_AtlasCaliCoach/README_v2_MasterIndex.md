# ATLAS Cali Coach V2 — Master Index & 1:1 App-Bauplan

**Quelle**: `E:\sas\lauri` (deine Original-Spec)
**Architektur**: Hub-and-Spoke PWA, Event-Driven Backend, async KI-Vision-Pipeline
**Stack**: React/TypeScript PWA + FastAPI Python + PostgreSQL+pgvector + Claude + MediaPipe

---

## Alle 16 XMI-Dateien für EA

| # | Datei | EA-Diagrammtyp | Notation | Inhalt |
|---|-------|-----------------|----------|---------|
| 01 | `01_C4_L1_SystemContext.xml` | Component | **C4 L1** | 3 Akteure, ATLAS-System, 5 externe Systeme (Claude, OpenAI, 20 Studien-Ordner, YouTube, Push) |
| 02 | `02_C4_L2_Container.xml` | Component | **C4 L2** | 5 Boundaries (UI/Backend/AI/Data/API), ~30 Components, ~30 Dependencies |
| 03 | `03_BPMN_Phase1_DataIngestion.xml` | Activity | **BPMN 2.0** | Knowledge Bootstrap — 14 Schritte, 4 Swimlanes |
| 04 | `04_BPMN_Phase2_Onboarding.xml` | Activity | **BPMN 2.0** | User Onboarding + Plan-Generation — 18 Schritte, 4 Swimlanes |
| 05 | `05_BPMN_Phase3_TrainingExecution.xml` | Activity | **BPMN 2.0** | Operativer Loop + ZNS-Kill-Switch — 17 Schritte, 3 Decisions, 5 Swimlanes |
| 06 | `06_BPMN_Phase4_VisionFeedback.xml` | Activity | **BPMN 2.0** | Vision-AI-Loop mit Adaptive-Plan-Update — 15 Schritte, 6 Swimlanes |
| 07 | `07_Class_Domain_Model.xml` | Logical (Class) | **UML 2.5** | 10 Domain-Klassen + 8 Assoziationen |
| 08 | `08_State_Session_Lifecycle.xml` | State Machine | **UML SM** | 9 States + Kill-Switch-Pfad, 17 Transitions |
| 09 | `09_Sequence_VisionFeedbackLoop.xml` | Sequence | **UML SD** | 12 Messages, 9 Lifelines |
| 10 | `10_UseCase_Diagram.xml` | Use Case | **UML UC** | 5 Akteure × 25 Use Cases in 5 Packages |
| 11 | `11_HubSpoke_Flowchart.xml` | Activity | **Flowchart** | Hub-Spoke aus Original-Mermaid als UML |
| 12 | `12_Deployment_PWA.xml` | Deployment | **UML Deploy** | Cloud-Topologie: Vercel + Cloud Run + Supabase + Upstash |
| **13** | `13_C4_L3_TabCoach.xml` | Component | **C4 L3** | Tab-Coach Components: Chat-Bubbles, VoiceInput, Plan-Card, Sources-Box, ZNS-Tile, Adaptive-Banner |
| **14** | `14_C4_L3_TabLogbook.xml` | Component | **C4 L3** | Tab-Logbook: Grid, Reps-Stepper, RPE-Slider, Pain-Slider, Rest-Timer, Kill-Modal, IndexedDB-Offline-Queue |
| **15** | `15_C4_L3_TabDatabase.xml` | Component | **C4 L3** | Tab-Database: Masonry-Grid, Cards, Filter-Pills, Semantic-Search, Auto-Thumbnail, Auto-Description |
| **16** | `16_C4_L3_TabOverview.xml` | Component | **C4 L3** | Tab-Overview: Streak-Tile, Volume-Chart, ZNS-Curve, SSC-Efficiency, Symmetry-Ring, Weak-Link-List |

---

## 1:1 App-Bauplan — Section / Software / Format / Plattform / Layout

### Frontend-Sections (PWA, React 18 + TypeScript 5)

| Section | Software/Library | Output-Format | Ziel-Plattform | Layout-Pattern |
|---------|---------------------|-----------------|------------------|------------------|
| **ModularShell** | React 18 + Vite + vite-plugin-pwa | `.tsx` + Service-Worker | Browser (iOS Safari 16+, Android Chrome, Desktop) | App-Shell mit Offline-Cache |
| **MainHub** | React + radix-ui/react-tabs | `.tsx` | PWA | Bottom-Tab-Bar (Mobile) / Side-Nav (Desktop ≥ 768px) |
| **Tab-Coach** | Zustand + @anthropic-ai/sdk + Vercel-AI-SDK streaming | `.tsx` + SSE | PWA | Chat-Bubble-Stack, Typewriter, Sources-Box, Voice-Toggle |
| **Tab-Logbook** | react-hook-form + zod + @tanstack/react-table | `.tsx` + IndexedDB | PWA Offline-First | Grid mit großen Touch-Targets (≥ 44pt), Sliders 0-10 |
| **Tab-Database** | Tailwind + next-themes (Chimneyfire) | `.tsx` | PWA | Masonry-Grid 2-Spalt (Mobile) / 4-Spalt (Desktop), Filter-Pills |
| **Tab-Overview** | Recharts + Victory Native XL | `.tsx` | PWA | Dashboard-Cards mit ZNS/SSC/Volume-Charts |
| **VisionInterface** | navigator.mediaDevices.getUserMedia + MediaRecorder | `.tsx` + WebRTC | PWA Mobile-Web | Vollbild-Kamera-Preview, Big-Record-Button mid-bottom |

### Backend-Sections (Python 3.12 + FastAPI)

| Section | Library | Output | Ziel-Hosting | Pattern |
|---------|---------|--------|----------------|---------|
| **SessionManager** | FastAPI + Pydantic v2 + SQLAlchemy 2.0 async | `.py` Docker | Cloud Run eu-west | Stateful Service mit Redis-State |
| **ZNSManager** | pandas + numpy für Fatigue-Math | `.py` | Cloud Run | Stateless Worker mit 72h-Window-Redis-Cache |
| **SSCEngine** | Custom Prilepin-Tables | `.py` | Cloud Run | Pure Functions (deterministisch) |
| **VisionAI** | MediaPipe + OpenCV + ffmpeg | `.py` Docker | Cloud Run separat (CPU-stark) | Async-Job via Celery + Redis-Broker |
| **AtlasAICoach** | anthropic SDK + Prompt-Caching | `.py` | Cloud Run | Singleton mit Conversation-Memory in Redis |
| **Knowledge Ingestion** | pypdf + langchain + tiktoken | `.py` Celery | Cloud Run Cron-Job | Batch, läuft 1×/Tag oder on-demand |

### Daten-Sections

| Section | Tech | Format | Hosting |
|---------|------|--------|---------|
| **ATLAS_KNOWLEDGE_BASE** | Postgres 15 + pgvector (HNSW) | SQL DDL + 1536d-Vektoren | Supabase eu-central |
| **ExerciseDB** | Postgres + JSONB für Biomech-Tags | SQL + JSON-Seed | Supabase |
| **ProfileManager** | Postgres + RLS | SQL | Supabase |
| **Object Storage** | S3-API | Pre-signed URLs (TTL 1h) | Supabase Storage |
| **Cache** | Redis 7 | Key-Value | Upstash Serverless |

### Asset-Formate (im Repo)

| Asset | Format | Tool | Ziel-Ordner |
|-------|--------|------|-------------|
| Wireframes Lo-Fi | PNG | Excalidraw | `04_UI_Design/wireframes/` |
| Mockups Hi-Fi | Figma + PNG-Export | Figma | `04_UI_Design/mockups/` |
| Design-Tokens | JSON Style Dictionary | Figma-Tokens-Plugin | `04_UI_Design/tokens/` |
| Diagramme | **XMI 2.1** + Mermaid `.md` + PNG | Enterprise Architect | `03_Diagramme/XMI_v2_AtlasCaliCoach/` |
| API-Spec | OpenAPI 3.1 YAML (auto) | FastAPI `/openapi.json` | `09_Backend/openapi.yaml` |
| DB-Schema | SQL DDL + Alembic-Migrations | Alembic CLI | `05_Datenmodell/migrations/` |
| Backend-Code | Python 3.12 `.py` | VS Code + ruff + mypy | `09_Backend/atlas/` |
| Frontend-Code | TypeScript 5 `.ts/.tsx` | VS Code + ESLint + Prettier | `10_Frontend/src/` |
| Tests | pytest (BE) + Vitest + Playwright (FE) | – | `11_Testing/` |
| Container | Dockerfile + docker-compose.yml | – | `12_Deployment/` |
| CI/CD | GitHub Actions YAML | – | `12_Deployment/.github/workflows/` |

### UI-Layout-Prinzipien (User-friendly & intuitiv)

| Prinzip | Anwendung |
|---------|-----------|
| **Mobile-First, Bottom-Heavy** | Primary-Actions im unteren Drittel (Daumen-Reichweite) |
| **One-Tap-Rule** | Set-Loggen + Workout-Start max 1 Tap entfernt |
| **Dark-First Theme** | Sport-App: Gym-Beleuchtung / Outdoor-Sonne |
| **Optimistic UI** | Set-Save zeigt sofort "saved" — Server-Bestätigung asynchron |
| **Offline-First Logbook** | IndexedDB-Persistierung, Background-Sync bei Reconnect |
| **Voice-Optional** | Chat + Set-Logging via Web-Speech-API |
| **Haptic Feedback** | `navigator.vibrate(50)` bei Set-Save, längeres Pattern bei Kill-Switch |
| **Skeleton-Loading** | Keine Spinner — immer Layout-Skelett |
| **Empty-States mit CTA** | Kein blank-Screen, immer "Hinzufügen"-Button |
| **WCAG-AA Accessibility** | Touch-Targets ≥ 44pt, Contrast ≥ 4.5:1, Screen-Reader-Labels |
| **Streaming-Responses** | Chat Token-für-Token (perceived speed) |
| **Color-Code** | Cyan (Action), Green (Success), Yellow (Warning), Red (Kill-Switch) |

---

## EA-Import Schritt für Schritt

### 1. Projekt anlegen
```
File → New Project
Pfad: C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\EA_Projekt\Atlas_v2.eapx
Template: Software Engineering
```

### 2. XMI-Dateien importieren (in Reihenfolge)

Für jede Datei:
```
Rechtsklick auf Model im Browser-Panel
→ Import/Export → Import Package from XMI File
→ Datei wählen, Strip GUIDs: OFF, Import Diagrams: ON
→ Import
```

**Reihenfolge** (wichtig wegen Referenzen):
1. `01_C4_L1_SystemContext.xml`
2. `02_C4_L2_Container.xml`
3. `13_C4_L3_TabCoach.xml`
4. `14_C4_L3_TabLogbook.xml`
5. `15_C4_L3_TabDatabase.xml`
6. `16_C4_L3_TabOverview.xml`
7. `07_Class_Domain_Model.xml`
8. `10_UseCase_Diagram.xml`
9. `11_HubSpoke_Flowchart.xml`
10. `03_BPMN_Phase1_DataIngestion.xml`
11. `04_BPMN_Phase2_Onboarding.xml`
12. `05_BPMN_Phase3_TrainingExecution.xml`
13. `06_BPMN_Phase4_VisionFeedback.xml`
14. `08_State_Session_Lifecycle.xml`
15. `09_Sequence_VisionFeedbackLoop.xml`
16. `12_Deployment_PWA.xml`

### 3. Diagramme platzieren
Nach jedem Import: Rechtsklick auf Package → Add Diagram → Elemente per Drag-and-Drop → F5 Auto-Layout.

### 4. Reports & Code-Generation
- **HTML-Doku**: `Project → Reports → Publish → HTML Report`
- **PDF-Doku**: `Project → Reports → Document Report`
- **Code-Gen**: Klassen-Package → F11 → siehe `EA_CODEGEN_WORKFLOW.md`
