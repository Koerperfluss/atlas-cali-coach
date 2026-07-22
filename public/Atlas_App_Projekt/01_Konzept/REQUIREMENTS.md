# Atlas — Requirements Specification

**Version**: 1.0
**Datum**: 2026-05-13
**Projekt**: Atlas Calisthenics-Coaching-App

---

## 1. Funktionale Anforderungen

### 1.1 Athlet (Hauptnutzer)

| ID | Anforderung | Prio | Quelle |
|----|-------------|------|--------|
| F-A01 | Athlet kann sich per E-Mail/Passwort registrieren und einloggen | Must | Use-Case |
| F-A02 | Athlet kann personalisierten Trainingsplan einsehen und ausführen | Must | UC_101, UC_401 |
| F-A03 | Athlet kann einzelne Sets mit Reps / Haltezeit / RPE loggen | Must | UC_402 |
| F-A04 | Athlet kann Videos zur Form-Analyse hochladen | Must | UC_103 |
| F-A05 | Athlet erhält automatisches Biomechanik-Feedback mit annotiertem Video | Must | UC_104 |
| F-A06 | Athlet sieht Achsensymmetrie-Score (links/rechts-Vergleich) | Should | UC_105 |
| F-A07 | Athlet kann Coaching-Fragen per Text oder Sprache stellen | Must | UC_106 |
| F-A08 | Athlet erhält Progressions-/Regressions-Empfehlungen basierend auf Verlauf | Must | UC_107 |
| F-A09 | Athlet sieht Trainings-Streak + historischen Vergleich | Should | UC_404 |
| F-A10 | Athlet kann Übungen aus Datenbank durchsuchen / filtern | Must | UC_209 |
| F-A11 | Athlet kann eigene Notizen / Studien archivieren | Should | UC_302, UC_303 |
| F-A12 | Athlet kann YouTube / Instagram-Links als Übungs-Quelle einfügen | Must | UC_201, UC_202 |

### 1.2 Trainer (optionale Rolle)

| ID | Anforderung | Prio | Quelle |
|----|-------------|------|--------|
| F-T01 | Trainer kann Trainingspläne für Athleten erstellen | Must | UC_101 |
| F-T02 | Trainer kann Plan-Adaption nach Feedback durchführen | Must | UC_102 |
| F-T03 | Trainer kann historische Sessions aller seiner Athleten einsehen | Should | UC_404 |
| F-T04 | Trainer archiviert eigene Pläne | Should | UC_301 |

### 1.3 Atlas KI (Systemakteur)

| ID | Anforderung | Prio | Quelle |
|----|-------------|------|--------|
| F-K01 | KI führt Pose-Estimation auf hochgeladenen Videos durch (MediaPipe / OpenPose) | Must | UC_104 |
| F-K02 | KI berechnet Gelenkwinkel + Symmetrie-Score | Must | UC_105 |
| F-K03 | KI generiert annotiertes Video mit Skelett-Overlay | Should | F_F03 |
| F-K04 | KI gibt textuelles Coaching-Feedback via Claude API (Sonnet) | Must | UC_104 |
| F-K05 | KI lädt RAG-Kontext aus Wissensarchiv für Coaching-Antworten | Must | UC_306 |
| F-K06 | KI generiert Auto-Beschreibung + Kategorisierung für neue Übungen | Must | UC_205 |
| F-K07 | KI gibt Progressive-Overload-Empfehlung nach jeder Session | Must | UC_107 |
| F-K08 | KI empfiehlt Deload-Woche bei zu hoher RPE-Akkumulation | Should | UC_109 |

### 1.4 Medien-API (Externer Akteur)

| ID | Anforderung | Prio | Quelle |
|----|-------------|------|--------|
| F-M01 | Auto-Thumbnail-Extraktion via YouTube / Instagram oEmbed | Must | UC_204 |
| F-M02 | Fallback: yt-dlp für Thumbnail bei oEmbed-Fehlern | Should | - |

---

## 2. Nicht-funktionale Anforderungen

| ID | Kategorie | Anforderung | Messwert |
|----|-----------|-------------|----------|
| N-01 | Performance | Cycle-Time Coaching-Antwort (Text) | < 3 s p95 |
| N-02 | Performance | Form-Check End-to-End (Video 10s, Analyse + Annotation) | < 45 s p95 |
| N-03 | Performance | App-Start Cold Boot | < 2 s |
| N-04 | Skalierbarkeit | Concurrent Active Users | 10.000+ |
| N-05 | Verfügbarkeit | Uptime API + DB | ≥ 99.5 % monatlich |
| N-06 | Sicherheit | Auth: JWT-basiert, Refresh-Token-Rotation | OWASP ASVS L2 |
| N-07 | Sicherheit | Verschlüsselung at-rest (PostgreSQL) | AES-256 |
| N-08 | Sicherheit | TLS für alle API-Endpoints | TLS 1.3 minimum |
| N-09 | Privacy | Videos privat per User (RLS), löschbar via DSGVO-Request | DSGVO-konform |
| N-10 | Kostenkontrolle | Claude-API-Budget pro User | < $0.50 / Tag |
| N-11 | Offline | Logbuch-Eintrag offline möglich, Sync bei Reconnect | Eventual Consistency |
| N-12 | Mobile | Native iOS + Android, geteilte Codebase (React Native) | iOS 16+, Android 12+ |
| N-13 | Mobile | Videoaufnahme + Player ohne externe App | Native Implementation |
| N-14 | Wartbarkeit | Test Coverage (Backend) | ≥ 75 % |
| N-15 | Wartbarkeit | Docs aktuell zu jeder Release | Confluence / Notion |

---

## 3. Constraints

- **Tech-Stack vorgegeben**: React Native (Frontend) / FastAPI Python (Backend) / Supabase PostgreSQL+pgvector (Daten)
- **KI-Provider**: Anthropic Claude Sonnet 4 (Coaching), MediaPipe Pose (Vision), OpenAI-Embeddings (RAG)
- **Storage**: Object-Storage (Supabase Storage / S3-kompatibel)
- **Push Notifications**: FCM (Android) + APNS (iOS)
- **Deployment Backend**: Docker auf Cloud Run / Fly.io
- **CI/CD**: GitHub Actions, automatische Builds für Test-Flight / Internal-Track

## 4. Out-of-Scope (V1)

- Live-Video-Coaching (1-zu-1 mit Trainer)
- Wearable-Integration (Apple Watch, Whoop)
- Marketplace für Trainer / Pläne (Monetarisierung)
- Mehrsprachigkeit über DE/EN hinaus

## 5. Akzeptanz-Kriterien (Beispiele)

**F-A05 (Form-Check)**:
- Gegeben: Athlet hat ein 5–15 s Video einer Übung
- Wenn: Video hochgeladen + Übung gewählt
- Dann: Innerhalb 45 s erscheint annotiertes Video + Score (0–100) + Top-3-Verbesserungen
- Negativ: Bei < 30 detektierten Frames → Fehlermeldung "Video zu kurz / schlechte Qualität"

**F-A07 (Coaching-Chat)**:
- Gegeben: Athlet stellt Frage zu Übung X
- Wenn: KI hat ≥ 1 WissensEintrag mit Tag X
- Dann: Antwort referenziert mindestens 1 Quelle aus Archiv (Zitate-Link)
- Negativ: Kein Match → KI gibt allgemeine Antwort + Hinweis "keine spezifischen Quellen im Archiv"
