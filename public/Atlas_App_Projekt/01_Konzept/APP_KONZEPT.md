# ATLAS — Calisthenics AI Coach & Logbuch

## Vision
Atlas ist eine intelligente Calisthenics-Trainings-App, die als persoenlicher KI-Coach, Logbuch und Wissensdatenbank fungiert. Die App kombiniert KI-gestuetzte Biomechanik-Analyse mit einer innovativen Uebungsdatenbank und einem umfassenden Wissensarchiv.

---

## 3-Tab-Architektur

### Tab 1: ATLAS KI-Assistent (Coach & Vision Agent)
- **KI-Coach**: Versteht Biomechanik, Trainingswissenschaften, Physik, Coaching-Methodik
- **Vision Agent**: Analysiert Video/Bild fuer Form-Check, Achsensymmetrie, Bewegungsqualitaet
- **Trainingsplanung**: Erstellt, adaptiert und optimiert individuelle Trainingsplaene
- **Videoanalyse**: Frame-by-Frame Biomechanik-Analyse (Gelenkwinkel, Kraftvektoren, Symmetrie)
- **Chat-Interface**: Natuerliche Sprache fuer Coaching-Fragen, Technik-Tipps, Progressions-Empfehlungen

#### KI-Faehigkeiten
| Bereich | Funktion |
|---------|----------|
| Biomechanik | Gelenkwinkel-Messung, Bewegungsachsen-Analyse, Symmetrie-Check |
| Coaching | RPE-basierte Belastungssteuerung, Deload-Empfehlungen, Periodisierung |
| Trainingswissenschaft | Progressive Overload, Volumen-Management, Erholungs-Analyse |
| Physik | Hebelarm-Analyse, Schwerpunkt-Berechnung, Kraftlinien-Visualisierung |
| Ernaehrung | Makro-Empfehlungen basierend auf Trainingsphase und Ziel |

### Tab 2: Uebungsdatenbank (Gymnify-Style)
- **Medien-Import**: YouTube-Link, Instagram-Link, eigene Videos einfuegen
- **Auto-Thumbnail**: Automatische Vorschaubilder aus verlinkten Videos
- **Auto-Beschreibung**: KI generiert Uebungsbeschreibung aus Video (Muskelgruppen, Schwierigkeit, Cues)
- **Kategorisierung**: Push/Pull/Legs/Core, Schwierigkeitsgrad, Equipment, Progressionsstufe
- **Plan-Integration**: Uebungen aus DB direkt in Trainingsplaene ziehen (Drag & Drop)

#### Uebungs-Datenstruktur
- Name, Kategorie (Push/Pull/Legs/Core/Skill)
- Primaere + Sekundaere Muskelgruppen
- Schwierigkeitsgrad (1-10 Calisthenics-Skala)
- Video-URL (YouTube/Instagram/lokal)
- Thumbnail (auto-generiert)
- Beschreibung (auto/manuell)
- Cues / Coaching-Punkte
- Progressionen (leichter → schwerer)
- Regressionen (einfachere Varianten)

### Tab 3: Wissensarchiv & Datenbank
- **Trainingsplaene**: Alle bisherigen Plaene archiviert und durchsuchbar
- **Studien**: Wissenschaftliche Paper, Zusammenfassungen, Erkenntnisse
- **Notizen**: Eigene Coaching-Notizen, Erfahrungswerte, Klienten-Feedback
- **KI-Kontext**: Archiv dient als Wissensbasis fuer den Atlas-KI-Assistenten (RAG)
- **Tagging**: Alles mit Tags versehen (Muskelgruppe, Phase, Autor, Datum)
- **Volltextsuche**: Ueber alle archivierten Inhalte

---

## Kernfeatures

### 1. Logbuch (Training Log)
- Set-by-Set Erfassung: Uebung, Reps, Haltezeit, RPE, Notizen
- Calisthenics-spezifisch: Haltezeiten (Planche, Front Lever), Skill-Progressionen
- Session-Zusammenfassung mit Volumen, Intensitaet, Dauer
- Historischer Vergleich (letztes Training, Woche, Monat)

### 2. Progressive Overload Tracker
- Automatische Erkennung: Stagnation, Fortschritt, Uebertraining
- Empfehlungen: naechste Progression, Deload-Woche, Volumen-Anpassung
- Visualisierung: Kraft-/Skill-Kurven ueber Zeit

### 3. Form-Check (Vision AI)
- Video hochladen → KI analysiert Bewegungsqualitaet
- Gelenkwinkel-Overlay auf Video
- Symmetrie-Score (links vs. rechts)
- Verbesserungsvorschlaege mit Referenz-Overlay

### 4. Plan-Builder
- Drag & Drop aus Uebungsdatenbank
- Wochen-/Mesozyklus-Struktur
- Auto-Balancing: Push/Pull-Ratio, Volumen-Verteilung
- Export als PDF/Share

---

## Zielgruppe
- Calisthenics-Athleten (Anfaenger bis Fortgeschritten)
- Personal Trainer mit Calisthenics-Fokus
- Selbststaendige Trainierende die Form-Feedback wollen

## Tech-Stack (Vorschlag)
- **Frontend**: React Native (iOS + Android) oder Flutter
- **Backend**: Node.js / Python FastAPI
- **KI**: Claude API (Coaching) + OpenAI Vision / MediaPipe (Pose Estimation)
- **DB**: PostgreSQL + Supabase (Auth, Storage, Realtime)
- **Medien**: Cloudflare R2 / S3 fuer Video-Thumbnails
- **Search**: Meilisearch oder Typesense (Volltext ueber Archiv)
