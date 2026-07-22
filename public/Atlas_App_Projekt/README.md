# Atlas — Calisthenics-Coaching-App

> KI-gestützte Calisthenics-Trainings-App mit Form-Analyse, individuellem Coaching und Trainingsverlauf.

**Version**: 1.0 · **Datum**: 2026-05-13

---

## Projektübersicht

Atlas vereint vier Kernfunktionen in einer Mobile-App:

1. **KI-Coach** — personalisierter Trainingsplan, Coaching-Chat, Progressions-Empfehlungen
2. **Übungsdatenbank** — Eigene Übungen via YouTube/Instagram-Link, Auto-Beschreibung durch KI
3. **Wissensarchiv** — Studien, Notizen, alte Pläne, semantische Suche
4. **Logbuch** — Set-für-Set-Tracking mit RPE, automatische Volumen-/Trend-Analyse

**Special Feature**: **Form-Check** — Athlet filmt sich, KI analysiert via Pose-Estimation Gelenkwinkel + Symmetrie und gibt biomechanisches Feedback.

---

## Projektstruktur

```
Atlas_App_Projekt/
├── README.md                          ← diese Datei
├── 00_EXPORT_Vorschau/                ← HTML-Vorschauen aller Markdowns/Diagramme
├── 01_Konzept/
│   ├── APP_KONZEPT.md                 ← Vision, Personas, Feature-Liste
│   └── REQUIREMENTS.md                ← Funktionale + nicht-funktionale Anforderungen
├── 02_Architektur/
│   ├── ARCHITEKTUR_UEBERSICHT.md      ← 4-Schichten-Architektur erklärt
│   ├── MODULE.md                      ← Modul-Katalog je Schicht
│   └── SCHNITTSTELLEN.md              ← REST/gRPC/Storage/Externe APIs
├── 03_Diagramme/
│   ├── EA_IMPORT_ANLEITUNG.md         ← Quick-Start für EA-Import (3-Step)
│   ├── EA_Projekt/                    ← XMI 1.x (Legacy, kompakt)
│   │   ├── Atlas_UseCase.xml
│   │   ├── Atlas_Activity_Hauptfluss.xml
│   │   ├── Atlas_Klassendiagramm.xml
│   │   ├── Atlas_Komponentendiagramm.xml
│   │   ├── Atlas_Sequenz_FormCheck.xml
│   │   └── Atlas_Zustandsdiagramm.xml
│   ├── XMI/                           ← XMI 2.1 (modern, EA 15+ kompatibel) ⭐ EMPFOHLEN
│   │   ├── Atlas_UseCase.xml
│   │   ├── Atlas_Activity_Hauptfluss.xml
│   │   ├── Atlas_Klassendiagramm.xml
│   │   ├── Atlas_Komponentendiagramm.xml
│   │   ├── Atlas_Sequenz_FormCheck.xml
│   │   └── Atlas_Zustandsdiagramm.xml
│   └── Exports/                       ← Platz für PDF/PNG-Exports aus EA
├── 04_UI_Design/                      ← Mockups, Figma-Links
├── 05_Datenmodell/                    ← SQL-Schema-Dateien
├── 06_KI_Atlas/                       ← System-Prompts, Few-Shot-Beispiele
├── 07_Uebungsdatenbank/               ← Seed-Daten für Übungen
├── 08_Wissensarchiv/                  ← Initial-Content (Studien, Methoden)
├── 09_Backend/                        ← FastAPI-Code (kommt später)
├── 10_Frontend/                       ← React-Native-Code (kommt später)
├── 11_Testing/                        ← Test-Pläne, Coverage-Reports
└── 12_Deployment/                     ← Docker, CI/CD, Cloud-Config
```

---

## EA-Import — Schritt-für-Schritt

### Schritt 1: Neues EA-Projekt anlegen

1. **Enterprise Architect** öffnen
2. `File → New Project`
3. Name: `Atlas_Calisthenics_App`
4. Speicherort: `C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\EA_Projekt\Atlas.eapx`
5. `Create`

### Schritt 2: XMI-Dateien importieren

Verwende die **modernen XMI 2.1-Dateien** aus `03_Diagramme/XMI/` (besser für EA 15+).
Falls Probleme: Fallback auf `03_Diagramme/EA_Projekt/` (Legacy XMI 1.x).

Für **jede der 6 XML-Dateien**:

1. Rechtsklick auf `Model` im Browser-Panel (links)
2. `Import/Export → Import Package from XMI File...`
3. Datei auswählen (in Reihenfolge):
   1. `Atlas_UseCase.xml` (Use-Case-Diagramm)
   2. `Atlas_Activity_Hauptfluss.xml` (Activity Diagram)
   3. `Atlas_Klassendiagramm.xml` (Datenmodell)
   4. `Atlas_Komponentendiagramm.xml` (Systemarchitektur)
   5. `Atlas_Sequenz_FormCheck.xml` (Sequenzdiagramm)
   6. `Atlas_Zustandsdiagramm.xml` (Zustandsautomat)
4. `Import` klicken
5. Diagramm wird unter dem Model-Knoten angelegt

### Schritt 3: Diagramme visuell anordnen

Nach dem Import sind die Elemente da, aber noch nicht im Diagramm sichtbar:

1. Rechtsklick auf importiertes Package → `Add Diagram`
2. Diagrammtyp wählen (Use Case / Activity / Class / Component / Sequence / State)
3. Elemente aus dem Browser per Drag-and-Drop ins Diagramm ziehen
4. EA-Auto-Layout nutzen: `Diagram → Layout → Auto Layout` (oder `F5`)

### Schritt 4: Fallback — Manuell erstellen

Falls XMI-Import Probleme macht: nutze die XML-Dateien als **Vorlage** und baue die Diagramme manuell in EA nach:

- Alle Akteure, Use Cases, Klassen, Komponenten, States sind in den XML-Dateien dokumentiert
- Alle Attribute, Operationen, Assoziationen und Beziehungen mit Multiplizitäten enthalten
- 1:1-Übertragung ist möglich

---

## Diagramm-Übersicht

| Nr | Datei | Diagrammtyp | Inhalt |
|----|-------|-------------|--------|
| 1 | `Atlas_UseCase.xml` | Use Case | **4 Akteure, 29 Use Cases** in 4 Packages (Tab1 Coach, Tab2 Datenbank, Tab3 Wissen, Logbuch), 15 Assoziationen |
| 2 | `Atlas_Activity_Hauptfluss.xml` | Activity (PAD) | **Hauptfluss mit 4 Pfaden** (Training / Form-Check / Übungs-DB / Chat), 3 Swimlanes (User/App/KI) |
| 3 | `Atlas_Klassendiagramm.xml` | Class | **10 Klassen, 12 Assoziationen** — User, TrainingsPlan, TrainingsTag, Übung, SetVorlage, TrainingsSession, LogEintrag, FormAnalyse, WissensEintrag, AtlasKI |
| 4 | `Atlas_Komponentendiagramm.xml` | Component | **4-Schichten-Architektur** (Frontend / API / KI / Data) + Externe Services, mit 24 Dependencies (HTTPS/gRPC/SQL/S3) |
| 5 | `Atlas_Sequenz_FormCheck.xml` | Sequence | **17-Schritt Form-Check-Ablauf** mit 7 Lifelines (Athlet, App, FormAnalyseAPI, VisionAI, ClaudeAPI, PostgreSQL, ObjectStorage) |
| 6 | `Atlas_Zustandsdiagramm.xml` | State Machine | **TrainingsSession Lebenszyklus** (8 States + Initial + Final), 13 Transitionen |

---

## Tech-Stack im Überblick

| Schicht | Technologie |
|---------|-------------|
| Frontend | React Native (Expo) + TypeScript |
| Backend API | Python 3.12 + FastAPI + SQLAlchemy 2.0 (async) |
| KI | Anthropic Claude (Sonnet 4 + Haiku) + MediaPipe (Pose) + OpenAI Embeddings |
| Datenbank | PostgreSQL 15 (Supabase) + pgvector (Semantic Search) |
| Storage | Supabase Storage (S3-kompatibel) |
| Cache | Redis (Upstash Serverless) |
| Deployment | Docker auf Cloud Run (eu-west) |
| Monitoring | Sentry + Cloud-Run-Metrics + PostHog |
| Auth | Supabase Auth (JWT) + Apple/Google OAuth |
| CI/CD | GitHub Actions → Cloud Run Auto-Deploy |
| Push | FCM (Android) + APNs (iOS) |

---

## Nächste Schritte nach Diagramm-Import in EA

1. **Diagramm-Layouts feinschleifen** (manuell, da EA-XMI nur Logik enthält, kein Layout)
2. **PDF/PNG-Export** aus EA: `Project Browser → Diagramm → Save Diagram Image → PDF`
3. **Code-Generierung** (optional): `Code Engineering → Generate Source Code` für Klassendiagramm
4. **Requirements verlinken**: `Requirements`-Package in EA mit den IDs aus `REQUIREMENTS.md` (`F-A01..F-K08`)
5. **Sparx-Reuse**: HTML-Doku exportieren `Tools → Publish → HTML Report`

---

## Workflow (End-to-End)

```
[Athlet öffnet App]
        │
        ├─► [KI-Coach-Tab]
        │     ├─► Training planen / starten
        │     ├─► Set loggen (Reps / Haltezeit / RPE)
        │     └─► Coaching-Frage stellen ◄─── RAG aus Wissensarchiv
        │
        ├─► [Form-Check]
        │     ├─► Video aufnehmen + Übung wählen
        │     ├─► Upload zu Object-Storage
        │     ├─► Vision-AI: Pose-Estimation (33 Landmarks)
        │     ├─► Symmetrie- + Form-Score berechnen
        │     ├─► Claude-API: textuelles Coaching-Feedback
        │     ├─► Annotiertes Video generieren
        │     └─► Anzeige: Score + Top-3-Verbesserungen
        │
        ├─► [Übungs-DB-Tab]
        │     ├─► YouTube/Instagram-Link einfügen
        │     ├─► Auto-Thumbnail (oEmbed)
        │     ├─► Auto-Beschreibung (Claude Haiku)
        │     └─► Kategorisierung + Progression-Verknüpfung
        │
        └─► [Wissensarchiv-Tab]
              ├─► Plan / Studie / Notiz speichern
              ├─► Auto-Embedding (1536d Vektor)
              └─► Semantische Suche (pgvector)
```

---

## Lizenz & Autor

- **Projekt**: Atlas Calisthenics App (Konzeption)
- **Erstellt**: 2026-05-13
- **Tool-Unterstützung**: Claude Code für Konzept + Diagramm-Generierung

---

## Support

Bei EA-Import-Problemen: siehe **`03_Diagramme/EA_IMPORT_ANLEITUNG.md`** (Schritt-für-Schritt mit Screenshots-Hinweisen) oder versuche manuell aus den XML-Dateien zu erstellen — alle Elemente sind dort als strukturierter Text dokumentiert.
