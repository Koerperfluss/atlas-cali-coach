# 🔎 ATLAS Verifikationsbericht — Deep-System-Check

> Stand: 2026-08-03 · Lead-Verifikation nach Agent-Fanout-Fehlern (Auth-Limit)
> Prüfziel: Jede Datei/Logik aus `docs/ATLAS_MASTER_FLOWCHART.html` — existiert es, funktioniert es?

---

## 🟢 Build-Status
- `npm run build` → **✓ EXIT 0** (1693 Module, 2.17s)
- Commit `3bdde85` gepusht auf `Koerperfluss/atlas-cali-coach` (main)

---

## 1) UI-Layer — ✅ überwiegend funktional

| Datei | Status | Befund |
|---|---|---|
| `App.tsx` (1396 Zl.) | ✅ | 4 Tabs: coach / logbook / database / overview. Testmodus `?test=1`. Engine-Wiring verdrahtet. |
| `ui/coach/VisionInterface.tsx` | ✅ | Coach-UI, Video-Upload-Bereich integriert |
| `ui/onboarding/Onboarding.tsx` | ✅ | Interaktive Anamnese, Smart-Biometrie-Parser (89/186 aus Freitext/Plan) |
| `ui/logbook/LogbookGrid.tsx` | ✅ | Set-Eingabe + Pain-Slider |
| `ui/logbook/ExerciseInput.tsx` | ✅ | Echtzeit-Set-Input |
| `ui/logbook/LogbookContext.tsx` | ✅ | Logbook-State |
| `ui/PerformanceDashboard.tsx` | ⚠️ | ZNS/SSC-Viz vorhanden, bezieht Werte aus React-State statt live aus Sidebar |
| `ui/Wissensarchiv.tsx` | ✅ | Nutzt `knowledge.json` |
| `components/MainHub.tsx` | ✅ | Tab-Orchestrator, nutzt sessionManager + LogbookService |
| `components/WorkoutView.tsx` (22KB) | ⚠️ | groß, teils legacy — nicht im Flowchart als Kernkomponente |

> ⚠️ **Hinweis:** Es existieren Doppel-Strukturen (App.tsx rendert selbst + MainHub.tsx). Beide nutzen unterschiedliche Session-Logik — Redundanz-Risiko.

---

## 2) Engine-Layer — ✅ Engines existieren, ⚠️ 2 nicht voll verdrahtet

| Engine | Status | Befund |
|---|---|---|
| `core/SessionManager.ts` | ✅ | logSet, 12-Set-Limit (SKILL=6, STRENGTH=12), Kill-Switch, initializeSession. **Wird in App.tsx genutzt** (Z. 21, 201-250). |
| `core/ZNSManager.ts` | ✅ | 72h Fenster, CNSState, calculateCurrentState. Genutzt (Z. 22). |
| `core/SSCEngine.ts` | ⚠️ | Existiert + Prilepin-Logik korrekt. **Wird nur in AtlasAICoach mit MOCKED-Input genutzt** (`analyzeSet("3-0-1-0",0,100,1)`) — nicht an echte Set-Daten in App.tsx angeschlossen. |
| `services/BiomechanicsAnalyzer.ts` | ⚠️ | Existiert, wird **nirgends importiert** → toter Code (MVP-Leichtgewicht). |
| `core/math-engines.ts` | ⚠️ | ZNSEngine/SSCEngine-Duplikat — logisch redundant zu core/SSCEngine.ts + ZNSManager.ts |
| `services/VisionInterface.ts` | ✅ | **ECHTER MediaPipe-Pose** (33 Landmarks, CDN-Load, Fallback auf Simulation). Genutzt via `startVideoAnalysis` (App.tsx Z. 365). |

> ⚠️ **Gap:** `SSCEngine` + `BiomechanicsAnalyzer` erreichen die Runtime nicht mit echten Daten. Die Prilepin-/Leverage-Logik existiert, wird aber nicht von der Set-Eingabe gespeist.

---

## 3) Data-Layer — ✅ Datenquellen vorhanden & genutzt

| Quelle | Status | Befund |
|---|---|---|
| `data/knowledge.json` (45KB) | ✅ | RAG-artig, nutzt Wissensarchiv |
| `data/knowledge_base.json` | ✅ | Vollständig |
| `data/exercises.json` | ✅ | **Von App.tsx genutzt** (`EXERCISE_DATABASE = exercisesData.exercises`) |
| `data/exercises.ts` (18 Übungen) | ✅ | Genutzt von ExerciseDB → VisionInterface |
| `data/plans.ts` | ✅ | Master Protocol V9.2 |
| `services/ExerciseDB.ts` | ✅ | getAllExercises/getExercise, genutzt von VisionInterface |
| `services/LogbookService.ts` | ✅ | saveSession beim Session-Ende (App.tsx Z. 405) |
| `services/ProfileManager.ts` | ✅ | weight/height/armSpan/torso → bodyweight dynamisch |

> ✅ **Konsistenz:** exercises.json liefert type/zns_impact_multiplier; App.tsx erwartet `type` → kompatibel (`as unknown as Exercise[]`).

---

## 4) Flowchart-Gap-Analyse (BPMN Phase 1–4)

| Phase | Status | Befund |
|---|---|---|
| **1. Data Ingestion** | ⚠️ | `scripts/ingest_knowledge.py` existiert + lief (→ knowledge.json). Kein automatisierter Live-Ordnr-Scan im Frontend (clientseitig unnötig). |
| **2. Onboarding & Plan** | ✅ | Atlas-Coach-Interview (Onboarding.tsx), Plan-Generierung, Logbuch-Erstellung vorhanden |
| **3. Training Execution** | ✅ | Session-Start (`initializeSession`), Set-Logging via `SessionManager.logSet`, **Kill-Switch bei Pain≥8 / Fatigue≥85** (App.tsx Z. 236), Session-End + Sync via `LogbookService.saveSession` (Z. 405) |
| **4. Vision-AI Loop** | ✅ | Video-Upload (`<input type=file accept=video/*>`), **echte MediaPipe-Pose** (Pelvic-Tilt, Scapula-Leak), KB-Abgleich via ExerciseDB. ⚠️ Adaptive Planung (Plan-Anpassung aus Analyse) noch nicht vollständig — Analyse zeigt Report, schreibt aber nicht zurück in den Plan. |

---

## 🎯 Konsolidierte Gap-Liste (priorisiert)

### P1 — Muss fixiert werden
1. **SSCEngine an echte Daten anschließen** — `SSCEngine.analyzeSet` erhält derzeit `(0,100,1)` Mocks. Sollte mit realen setData (weight, reps, tempo) aus `SessionManager` gefüttert werden → Prilepin-Sweetspot live.
2. **BiomechanicsAnalyzer aktivieren oder entfernen** — toter Code. Entweder in `startVideoAnalysis`/`VisionInterface` einbinden (Leverage-Marker), sonst löschen (YAGNI).

### P2 — Konsolidierung
3. **Werkzeug-Duplikate auflösen** — `core/math-engines.ts` (ZNSEngine+SSCEngine) dupliziert `core/SSCEngine.ts`+`ZNSManager.ts`. Eine Quelle nutzen.
4. **App.tsx vs. MainHub.tsx Redundanz** — beide rendern Session-Logik/Sidebar. Klären welche die kanonische ist (empfohlen: App.tsx, da es den 4-Tab-Layout + Testmodus hat).

### P3 — Feature-Vervollständigung
5. **Adaptive Planung (Phase 4 Loop)** — Vision-Analyse-Ergebnis schreibt aktuell nur einen Report, passt aber den Plan nicht automatisch an (im Flowchart: „nächste Session wird angepasst").

---

## ✅ Bestätigte Funktionen (funktionieren nachweislich)
- Video-Upload → echte MediaPipe-Pose-Analyse (Report: Score, TUT, PPT/Scapula, Anomalien, Korrekturen)
- Dynamische Übungen aus exercises.json + Profil (Gewicht aus bodyweight, nicht hardcoded)
- Engine-Wiring: SessionManager.logSet, ZNSManager, LogbookService.loadSessions/saveSession
- Kill-Switch: Pain≥8 → NEURAL STOP-ALERT
- Testmodus `?test=1` — freie Navigation
- Live: https://cali-coach-atlas.web.app
