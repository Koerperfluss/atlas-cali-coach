# AI-Powered Calisthenics Coach – Implementation Plan

> **Ziel**: Gimnify-artiger AI-Coach als Web-App im bestehenden Körperfluss-Stack (Vite + React + TypeScript). Logbuch, Exercise Archive, Vision-Agent für Biomechanik-Analyse, interaktiver AI-Coach Chat, 2-Tages-Routinen.

## User Review Required

> [!IMPORTANT]
> **Plattform-Entscheidung**: Die Implementierung erfolgt als **Web-App** im bestehenden Körperfluss-Projekt (`/src/features/cali-coach/`). Die iOS-Swift-Dateien unter `SharedCoachCore/` dienen als Design-Referenz. Später kann ein natives iOS-Wrapping via Capacitor erfolgen.

> [!WARNING]
> **API-Key**: Das System nutzt `VITE_GEMINI_API_KEY` für alle AI-Operationen. Für Produktion wird ein Backend-Proxy empfohlen – aktuell reicht der Frontend-Key für Prototyping.

> [!IMPORTANT]
> **Daten-Persistenz**: Phase 1 nutzt `localStorage` + React Context. Firebase/Firestore-Migration ist als Phase 2 geplant. Bestätigung gewünscht.

---

## Architektur-Übersicht

```mermaid
graph TB
    subgraph "Feature Module: /src/features/cali-coach/"
        A[CaliCoachPage] --> B[ExerciseArchive]
        A --> C[TrainingLogbook]
        A --> D[AtlasVisionCoach]
        A --> E[AICoachChat]
        A --> F[RoutineBuilder]
    end
    
    subgraph "Services"
        G[caliCoachService.ts] --> H["@google/genai (Gemini)"]
        G --> I[localStorage Persistence]
        J[atlasVisionService.ts] --> H
    end
    
    B & C & D & E & F --> G
    D --> J
    
    subgraph "Existing Infrastructure"
        K[VisionAgentPage.tsx] -.->|Pattern-Referenz| D
        L[MediaAnalyzer.tsx] -.->|Pattern-Referenz| D  
        M[googleCloudAI.ts] -.->|Interface-Referenz| J
    end
```

---

## Proposed Changes

### Modul 1: Datenmodell & Service Layer

#### [NEW] [caliCoachModels.ts](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/models/caliCoachModels.ts)

Typisierte Datenstrukturen (inspiriert von `SharedCoachCore/Models.swift`):

```typescript
// Core Types
interface CaliExercise {
  id: string;
  name: string;
  category: CaliCategory;
  videoURL?: string;
  photoDataURL?: string;       // Base64 für localStorage
  instructions?: string;       // AI-generiert
  aiAnalysisHistory: AIAnalysisResult[];
  cuePoints: string[];         // Coaching Cues
  targetMuscles: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'elite';
  createdAt: string;
}

type CaliCategory = 
  | 'push' | 'pull' | 'legs' | 'core' 
  | 'skill' | 'mobility' | 'cardio' | 'planche' 
  | 'lever' | 'handstand' | 'muscle-up';

interface WorkoutLog {
  id: string;
  date: string;
  exerciseId: string;
  sets: ExerciseSet[];
  notes: string;
  mediaAnalysis?: AIAnalysisResult;
  rpe?: number;               // Rate of Perceived Exertion (1-10)
  mood?: 'great' | 'good' | 'ok' | 'tired' | 'bad';
}

interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  holdTime: number;            // Sekunden (für Statics)
  bandAssist?: string;         // z.B. "medium-red"
  tempo?: string;              // z.B. "3-1-2-0"
  isFailure: boolean;
}

interface TrainingRoutine {
  id: string;
  name: string;
  days: RoutineDay[];
  periodization: 'linear' | 'undulating' | 'block';
  createdAt: string;
}

interface RoutineDay {
  dayLabel: string;            // z.B. "Push Day", "Pull Day"
  exerciseSlots: { exerciseId: string; targetSets: number; targetReps: string; notes: string }[];
}

interface AIAnalysisResult {
  id: string;
  timestamp: string;
  exerciseName: string;
  mediaType: 'video' | 'image';
  biomechanics: string;        // Markdown
  weakLinks: string[];         // Identifizierte Defizite
  corrections: string[];       // Spezifische Korrekturen
  overallScore: number;        // 1-10
}
```

#### [NEW] [caliCoachService.ts](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/services/caliCoachService.ts)

CRUD-Service mit localStorage-Persistenz:
- `getExercises()`, `saveExercise()`, `deleteExercise()`
- `getWorkoutLogs()`, `saveWorkoutLog()`, `getLogsByExercise()`
- `getRoutines()`, `saveRoutine()`, `deleteRoutine()`
- Seed-Funktion mit ~20 vordefinierten Calisthenics-Übungen (Front Lever, Planche, MU, etc.)

#### [NEW] [CaliCoachContext.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/context/CaliCoachContext.tsx)

React Context Provider für globalen State aller Cali-Coach-Daten.

---

### Modul 2: Exercise Archive (Übungsarchiv)

#### [NEW] [ExerciseArchivePage.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/pages/ExerciseArchivePage.tsx)

| Feature | Detail |
|---------|--------|
| Grid/List View | Responsive Cards mit Thumbnail, Kategorie-Badge, Difficulty-Tag |
| Filter | Nach Kategorie (Push/Pull/Skill/...), Difficulty, Suchtext |
| Add Exercise | Modal: Name, Kategorie, Video-URL, Foto-Upload, Instructions |
| AI Auto-Generate | Button "✨ Generate Instructions" → Gemini analysiert Photo/Name |
| Exercise Detail | Vollbild-Card mit Video-Player, AI-Instructions, Log-Historie |

Design-Referenz: `SharedCoachCore/ExerciseLibraryView.swift` → Übertragung des SwiftUI-Patterns in React-Cards mit Premium Dark-UI.

---

### Modul 3: Training Logbook (Trainings-Tagebuch)

#### [NEW] [TrainingLogbookPage.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/pages/TrainingLogbookPage.tsx)

| Feature | Detail |
|---------|--------|
| Timeline View | Chronologische Liste aller Workouts mit Datum, Übung, Volumen |
| Quick-Log | Exercise auswählen → Sets/Reps/Hold/Band loggen → Save |
| RPE & Mood | Subjektive Belastung + Stimmung pro Workout |
| Notes | Freitext-Notizen (wie echter Coach-Austausch) |
| Media-Attach | Foto/Video an einzelne Logs anhängen → Atlas Vision Trigger |
| Stats View | Volumen-Progression, Häufigkeit pro Übung (Chart.js-artig via CSS) |

Design-Referenz: `SharedCoachCore/WorkoutTrackerView.swift` (Stepper-UI, Set-Liste).

---

### Modul 4: Atlas Vision Coach (Biomechanik-Analyse)

#### [NEW] [atlasVisionService.ts](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/services/atlasVisionService.ts)

**Kern-Innovation**: Spezialisierte Gemini-Prompts für Calisthenics-spezifische Biomechanik.

```typescript
// Kern-System-Prompt für den Atlas Coach
const ATLAS_SYSTEM_PROMPT = `
Du bist der Atlas Coach – ein KI-Biomechanik-Experte spezialisiert auf 
Calisthenics, Street Workout und Gymnastik-Skills.

Du analysierst Video- und Bilddaten auf:
1. GELENKWINKEL: Schulter, Hüfte, Knie, Handgelenk-Extension
2. KÖRPERLINIE: Hollow Body vs. Arch, Protraction/Retraction
3. SCHWACHSTELLEN: Scapula-Winging, Hip-Pike, Knee-Bend bei Levers
4. KOMPENSATIONEN: Übermäßige Trapez-Aktivierung, Lordose-Kompensation
5. PROGRESSIONS-EMPFEHLUNG: Basierend auf aktuellem Level

Für SCHWERE ATHLETEN (>90kg):
- Berücksichtige erhöhte Torque-Anforderungen (Square-Cube-Law)
- Empfehle Band-Progressionen spezifisch für Gewichtsklasse
- Bewerte Sehnen-Belastung konservativ

Antworte IMMER in diesem Format:
### 🔍 BIOMECHANISCHE ANALYSE
[Detaillierte Gelenkwinkel- und Körperlinien-Analyse]

### ⚠️ IDENTIFIZIERTE SCHWACHSTELLEN  
[Nummerierte Liste der Defizite in der kinetischen Kette]

### ✅ KORREKTUREN & DRILLS
[Spezifische Übungen/Drills zur Korrektur jeder Schwachstelle]

### 📊 FORM-SCORE: X/10
[Gesamtbewertung mit Begründung]

### 🎯 NÄCHSTER PROGRESSIONSSCHRITT
[Konkreter nächster Schritt basierend auf aktuellem Level]
`;
```

**Übungsspezifische Sub-Prompts**:

| Übung | Analyse-Fokus |
|-------|---------------|
| Front Lever | Schulter-Extension, Hip-Line, Scapula-Depression |
| Planche | Protraction, Lean-Winkel, Handgelenk-Extension |
| Muscle-Up | Transition-Phase, False-Grip, Swing vs. Strict |
| Handstand | Stacking, Shoulder-Angle, Finger-Balance |
| L-Sit | Kompression, Scapula-Depression, Hip-Flexion |
| Pull-Ups | Scapula-Retraction, ROM, Kipping-Detection |
| Push-Ups | Elbow-Tracking, Core-Line, Depth |
| Pistol Squat | Knee-Tracking, Ankle-Dorsiflexion, Balance |

#### [NEW] [AtlasVisionPage.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/pages/AtlasVisionPage.tsx)

UI basiert auf dem existierenden `VisionAgentPage.tsx`-Layout, erweitert um:
- **Exercise-Selector**: Dropdown mit allen Archiv-Übungen → lädt exercise-spezifischen Prompt
- **Split-View**: Video/Bild links, Analyse-Ergebnis rechts
- **Schwachstellen-Tags**: Visuelle Badges für identifizierte Defizite
- **Form-Score Gauge**: Animierter Score-Ring (0-10)
- **History**: Vergangene Analysen pro Übung → Fortschritts-Tracking

---

### Modul 5: Interactive AI Coach Chat

#### [NEW] [CaliCoachChat.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/components/CaliCoachChat.tsx)

Chat-Interface (Pattern von `Chatbot.tsx`) mit calisthenics-spezifischem System-Prompt:
- **Kontext-Injection**: Aktueller Trainingsplan, letzte Logs, identifizierte Schwachstellen
- **Planungs-Modus**: "Erstelle mir einen 8-Wochen Push/Pull Split für FL-Progression"
- **Studien-RAG**: PDF-Upload für Evidenz-Grounding (existierende Logik aus `VisionAgentPage`)
- **Heavyweight-Spezifik**: Automatisch integriertes Wissen aus `deep_research_calisthenics_heavyweight.md`

---

### Modul 6: Routine Builder (2-Tages-Routinen)

#### [NEW] [RoutineBuilderPage.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/pages/RoutineBuilderPage.tsx)

| Feature | Detail |
|---------|--------|
| Day Config | "Tag 1: Push + Skill", "Tag 2: Pull + Legs" |
| Drag-und-Drop | Übungen aus Archive in Tages-Slots ziehen |
| AI Suggest | "✨ Fülle optimal basierend auf meinen Schwachstellen" |
| Template Library | Vorgefertigte Split-Templates (Push/Pull, Upper/Lower, Full Body) |
| Export | Routine als Text/Markdown exportieren |

---

### Modul 7: Routing & Integration

#### [MODIFY] [App.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/App.tsx)

Neue Routen hinzufügen:
```
/cali-coach           → CaliCoachPage (Dashboard/Hub)
/cali-coach/archive   → ExerciseArchivePage
/cali-coach/logbook   → TrainingLogbookPage
/cali-coach/atlas     → AtlasVisionPage
/cali-coach/routines  → RoutineBuilderPage
```

#### [NEW] [CaliCoachPage.tsx](file:///Users/saschalagler/Desktop/(0)%20Körperfluss-%20Website%20Local%20/src/features/cali-coach/pages/CaliCoachPage.tsx)

Dashboard-Hub mit:
- Quick-Stats (letzte 7 Tage Volumen, Streak, nächstes Workout)
- Navigation zu allen Sub-Modulen
- Eingebetteter AI-Coach Chat (Sidebar)
- Letzte Analyse-Ergebnisse

---

## Dateistruktur

```
src/features/cali-coach/
├── models/
│   └── caliCoachModels.ts          # TypeScript Interfaces
├── services/
│   ├── caliCoachService.ts         # CRUD + localStorage
│   └── atlasVisionService.ts       # Gemini Vision Prompts
├── context/
│   └── CaliCoachContext.tsx         # React Context Provider
├── components/
│   ├── CaliCoachChat.tsx            # AI Chat Component
│   ├── ExerciseCard.tsx             # Übungs-Card Component
│   ├── WorkoutLogEntry.tsx          # Log-Entry Component
│   ├── FormScoreGauge.tsx           # Animierter Score-Ring
│   └── RoutineDaySlot.tsx           # Routine-Day Component
├── pages/
│   ├── CaliCoachPage.tsx            # Dashboard Hub
│   ├── ExerciseArchivePage.tsx      # Übungsarchiv
│   ├── TrainingLogbookPage.tsx      # Logbuch
│   ├── AtlasVisionPage.tsx          # Vision Analyse
│   └── RoutineBuilderPage.tsx       # Routine Builder
└── data/
    └── seedExercises.ts             # Vordefinierte Cali-Übungen
```

---

## Open Questions

> [!IMPORTANT]
> 1. **Design-System**: Soll der Cali-Coach das bestehende Körperfluss-Branding (Warm/Beige) nutzen oder ein eigenes Dark-Theme (wie in `CaliCoachApp.swift` mit Purple-Gradient)?
> 2. **Daten-Seed**: Sollen die ~20 vordefinierten Übungen bereits Instruktions-Texte enthalten, oder nur Name+Kategorie und der AI-Generate Button füllt den Rest?
> 3. **Reihenfolge**: Welches Modul soll zuerst implementiert werden? Empfehlung: Archive → Logbook → Atlas Vision → Chat → Routines

---

## Verification Plan

### Automated Tests
- `npm run dev` → Dev-Server starten, alle neuen Routen navigierbar
- Manueller E2E-Test: Übung anlegen → Log erstellen → Atlas-Analyse triggern → Ergebnis prüfen
- TypeScript-Kompilierung: `npx tsc --noEmit` → Null Fehler

### Manual Verification
- Exercise Archive: Übung hinzufügen, Foto uploaden, AI-Instructions generieren
- Logbook: Workout loggen mit Sets/Reps/Hold, RPE setzen
- Atlas Vision: Video/Bild hochladen, Exercise auswählen, Analyse-Output prüfen
- Chat: Trainingsplan-Frage stellen, Kontext-Injektion validieren
- Responsive: Mobile-View prüfen (375px, 768px, 1440px)
