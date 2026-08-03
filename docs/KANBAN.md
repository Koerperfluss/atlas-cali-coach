# 📋 ATLAS Cali Coach — Kanban Board

> Abgeleitet vom ATLAS Master Flowchart (BPMN 2.0 / C4 / Datenfluss)
> Stand: 03.08.2026 — Alle Tasks aus Ist-Analyse vs. Flowchart

---

## 🔴 SOFORT (Critical — User-blocking Bugs)

- [ ] **T-01: Video-Upload reparieren** — Button ruft nur `setVideoFileUploaded(true)` auf, kein `<input type="file">`. → Echten File-Input + VisionInterface-Service einbauen.
- [ ] **T-02: Übungen dynamisch aus DB** — `getExercisesForDay()` gibt hardcoded Arrays zurück. → Aus `EXERCISE_DATABASE` + Profil generieren, Gewichte aus `profile.weight` berechnen.
- [ ] **T-03: Leaked API-Key entfernen** — `AIzaSyDbGh5...` hardcoded auf Zeile 453. → Entfernen, nur noch aus localStorage.
- [ ] **T-04: Database-Tab mit echten Daten** — Zeigt nur 9 Einträge ohne Details. → Vollständige Biomechanik-Tags (Muskeln, Cues, ZNS-Faktor, Gelenke).

## 🟡 THIS WEEK (Architecture — Flowchart Gap)

- [ ] **T-05: Onboarding → Plan-Generierung** — Onboarding sammelt Profil, aber Plan ist hardcoded. → Plan aus Profil generieren (Ziele → Übungsauswahl, Gewicht → Lastberechnung).
- [ ] **T-06: SessionManager anbinden** — App.tsx hat eigenen ZNS-Counter, SessionManager.ts (mit Kill-Switch, 12-Set-Limit) wird nicht genutzt. → echten SessionManager einbinden.
- [ ] **T-07: Performance-Telemetry dynamisch** — "Straddle (1s)", "+50kg @ 4x6" hardcoded. → Aus Profil + Logbook-Daten berechnen.
- [ ] **T-08: MainHub vs App.tsx konsolidieren** — MainHub (modular) ist tot, App.tsx (Monolith) ist live. → Entscheidung: App.tsx modularisieren ODER MainHub aktivieren.

## 📋 BACKLOG (Flowchart Phase 4+)

- [ ] **T-09: VisionInterface MediaPipe** — Echte client-side Pose-Estimation statt Canvas-Mock.
- [ ] **T-10: Knowledge-Ingestion Pipeline** — 20 externe Ordner → knowledge.json automatisiert.
- [ ] **T-11: Supabase Migration** — localStorage → PostgreSQL + pgvector.
- [ ] **T-12: CI/CD** — GitHub Actions Auto-Deploy.

---

## ✅ DONE

- [x] ATLAS Master Flowchart HTML erstellt (docs/ATLAS_MASTER_FLOWCHART.html)
- [x] App umbenannt auf "Cali Coach Atlas"
- [x] Firebase Live-Deployment: https://cali-coach-atlas.web.app
- [x] Git-Repo: github.com/Koerperfluss/atlas-cali-coach
- [x] Testmodus-Bypass (?test=1) implementiert
- [x] Onboarding Biometrie-Parser (liest Werte aus Freitext/Plan)
