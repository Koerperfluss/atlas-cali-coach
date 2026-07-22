# ATLAS CALI COMMERCIAL V2 – MASTER BLUEPRINT V3

## 1. Projektkern

Atlas Cali Commercial V2 ist ein digitaler High‑Performance‑Coach für Calisthenics, aufgebaut auf:  

- Engine: ZNS‑Manager, SSC‑Engine, Session‑Manager mit 12‑Set‑Logik und Kill‑Switch.
- Interface: ModularShell + MainHub mit Tabs für Coach, Logbook, Database, Overview.
- Services: AtlasAICoach, AtlasCoTChain, LogbookService, ProfileManager, VisionInterface.
- Knowledge‑Base: `ATLASKNOWLEDGEBASE/*`, `cali plan`, `exercises.json`, `samplePlan.ts`.

Dieses Dokument ist Single Source of Truth für Struktur & nächsten Schritte (kein Autodeploy).

***

## 2. Inventory – vorhandene Bausteine

### 2.1 Engine (Backend Logik)

- `srccore/ZNSManager.ts`  
  72h‑Recovery‑Window, CNS‑States, GTG‑Empfehlungen, Score‑Tracking.

- `srccore/SSCEngine.ts`  
  TUT‑Analyse, Prilepin‑Sweetspot (60–70 %), SSC‑Qualität.

- `srccore/SessionManager.ts`  
  Session‑State, ZNS‑Impact, 12‑Set‑Limits (Skill 6, Strength 12), CNS‑Kill‑Switch, Logging.

- `srcstate/SessionManager.ts`  
  vereinfachter Wrapper/State‑Version (Kompatibilität zu älteren Referenzen).

- `src/services/AtlasCoTChain.ts`  
  5‑Step‑Reasoning‑Kette (ZNS‑Status → SSC → Biomechanik → Form → Entscheidung).

### 2.2 UI / Tabs

- `src/ui/ModularShell.tsx`  
  Dark STITCH‑Shell, globale Navigation, Frame.

- `src/components/MainHub.tsx`  
  Zentrale Schaltstelle mit Tabs: **Coach**, **Logbook**, **Database**, **Overview** und Wiring zu Engine/Services.

- `src/ui/logbook/LogbookGrid.tsx`  
  Tages‑/Block‑/Übung‑Grid, Set‑Eingabe, Pain‑Tracking, Alerts (Warning/Stop), CoT‑Output‑Banner.

- `src/ui/logbook/ExerciseInput.tsx`  
  Formular für Reps/Load/Quality, Vision‑Stub‑Indikator, Call to `toggleSetComplete`.

- `src/ui/logbook/SessionSummary.tsx`  
  kompakte Session‑Übersicht (Volume, ZNS, Alerts).

- `src/ui/PerformanceDashboard.tsx`  
  Dashboard‑View (ZNS‑Score, Volumen, Status‑Kacheln), angebunden an SessionManager/ZNSManager.

- `src/ui/logbook/LogbookContext.tsx`  
  globaler Logbook‑State (aktive Day/Exercise, Set‑Daten, Pain, latestAlert).

### 2.3 Services / Tools

- `src/services/AtlasAICoach.ts`  
  generiert Coaching‑Anweisungen aus ZNS‑/SSC‑Daten + Biomechanik‑Meta.

- `src/services/AtlasCoTChain.ts`  
  CoT‑Wrapper zur strukturierten Auswertung der Session (Steps, finalInstruction).

- `src/services/LogbookService.ts`  
  LocalStorage‑Persistence für `SessionState` (save/load/clear Sessions).

- `src/services/ProfileManager.ts`  
  Nutzerprofil (Experience‑Level, Ziele, Language, Injury‑History), momentan ohne sichtbares UI.

- `src/services/VisionInterface.ts`  
  Vision‑Stub: markiert Vision‑ready Übungen, bereitet spätere Gelenkwinkel‑Engine vor.

### 2.4 Data / Knowledge‑Base

- `src/data/exercises.json`  
  biomechanisch getaggte Übungen inkl. `primaryMarkers`, Muskelgruppen, `znsImpactMultiplier`, Typ (Skill/Strength).

- `src/data/samplePlan.ts`  
  Demo‑Plan mit Days/Blocks/Exercises als Basis für das Logbook.

- `ATLASKNOWLEDGEBASE/*`, `docs/*`, `cali plan/*`  
  tiefe Biomechanik‑ und SSC‑Daten (Anti‑Gravity, SSC‑Framework, ZNS‑Adaptation), teilweise schon in `exercises.json` reflektiert, Distillation läuft.

***

## 3. Finaler UI‑Aufbau – Vier Hauptbereiche

Alle Tabs werden über `MainHub` in `ModularShell` gerendert.

### 3.1 Tab „Coach“

**Zweck:** High‑Level‑Coaching‑Layer, der aus dem aktuellen Session‑State konkrete Cues/Warnings/Stops ausgibt.

- Komponenten:  
  - Hero‑Panel mit „Atlas Intelligence“ (STITCH‑Style), aktueller CNS‑Status, Kurzbeschreibung.
  - CoT‑Steps‑Liste aus `AtlasCoTChain` (`steps`, `finalInstruction`).
- Datenquellen:  
  - `SessionManager.getSessionStats()` (Logs, ZNS‑Verlauf).
  - `ZNSManager.getCurrentScore()`.
  - `AtlasCoTChain.process(...)` + `AtlasAICoach.generateInstructions(...)` für finalen Coaching‑Output.

### 3.2 Tab „Logbook“

**Zweck:** Primary Work Surface für Logging, Pain‑Tracking, Kill‑Switch‑Feedback.

- Komponenten:  
  - `LogbookGrid` mit Days/Blocks/Exercises aus `samplePlan`.
  - In jedem Exercise‑Slot: `ExerciseInput` + Live‑Pain‑Slider, Vision‑Badge, Set‑Status.
  - `SessionSummary` am unteren Rand für Session‑Status.
- Datenquellen:  
  - `LogbookContext` (aktive Day/Exercise, Set‑Daten, Pain, latestAlert).
  - `SessionManager.logSet(...)` inkl. 12‑Set‑Limits & CNS‑Kill‑Switch (Warnings/Stops erscheinen als `latestAlert`).

### 3.3 Tab „Database“

**Zweck:** Visualisierung der Exercise‑DB als GUI‑Front für `exercises.json`.

- Komponenten:  
  - Karten‑Grid für jede Übung: Name, Typ (Skill/Strength), Muskelgruppen, PrimaryMarkers.
  - Simple Filter/Filter‑Placeholder (e.g. nach Typ/Muskelgruppe).
- Datenquellen:  
  - `exercises.json` als `exercisesData`, simple Map/Filter im UI.

### 3.4 Tab „Overview / Dashboard“

**Zweck:** Performance‑ und ZNS‑Übersicht; Brücke zwischen vieler Session‑Telemetrie und User‑Lesbarkeit.

- Komponenten:  
  - `PerformanceDashboard` mit ZNS‑Score, ggf. Trend (heute / letzte Session), Volumen, Count von Warnings/Stops.
  - Platzhalter‑Section für spätere ZNS‑Curves / SSC‑Graphs.
- Datenquellen:  
  - `SessionManager.getSessionStats()` (exerciseStats, logs, isLocked, lockReason).
  - Optional: aggregierte Daten aus `LogbookService.loadSessions()` (historische Sessions).

***

## 4. Minimaler Rest‑Backlog (ohne Code)

### 4.1 Vision‑Engine (Stufe 3)

**Ist:** VisionInterface‑Stub + Vision‑Badges in ExerciseInput (Vision‑ready Markierung).

**Soll:**  

- Service: `VisionInterface` um echte Gelenk‑Winkel‑Erkennung erweitern (z.B. Pose‑Engine).  
- UI: Im Tab „Coach“ oder „Overview“ ein Panel, das Form‑Fehler aus Vision‑Messungen direkt in CoT‑Chain einspielt (Form‑Error → AtlasCoTChain → Coaching‑Text).  

**Basis:** `VisionInterface.ts`, `exercises.json.markers`, vorhandener Vision‑Stub in `ExerciseInput`.

### 4.2 User‑ / Tier‑Management (Commercial Wrapper)

**Ist:** ProfileManager speichert Experience‑Level, Goal, Language, Injury‑History, aber kein sichtbares UI / keine Tier‑Trennung.

**Soll:**  

- Neues UI‑Panel (z.B. in „Overview“ oder eigener Tab „Profile“) mit Formular für Profilfelder + Tier‑Auswahl (Basic/Pro).  
- Integration in AtlasCoTChain/AtlasAICoach (z.B. andere Volumen‑Targets, unterschiedliche Warn‑Schwellen je Tier).  

**Basis:** `ProfileManager.ts`, bestehende Engine‑Services.

### 4.3 Knowledge‑Base‑Distillation (Anti‑Gravity / Cali Plan)

**Ist:**  
- ATLASKNOWLEDGEBASE (SSC‑Framework, ZNS‑Adaptation, Biomechanik) ist teilweise in `exercises.json` und AtlasAICoach eingeflossen, aber noch nicht vollständig.

**Soll:**  

- Systematische Durcharbeitung der `cali plan` / Anti‑Gravity‑Docs und Übertragung in:  
  - `exercises.json` (Marker, Zielvolumina, ZNS‑Wichtungen).  
  - AtlasCoTChain (Regeln, wann welches Coaching‑Pattern getriggert wird).  
  - Optional: weitere Core‑Docs (z.B. `CORELOGIC.md` / `FULLMAPPINGMATRIX.md`).  

**Basis:** `ATLASKNOWLEDGEBASE/*`, `cali plan/*`, `exercises.json`, `AtlasAICoach.ts`, `AtlasCoTChain.ts`.
