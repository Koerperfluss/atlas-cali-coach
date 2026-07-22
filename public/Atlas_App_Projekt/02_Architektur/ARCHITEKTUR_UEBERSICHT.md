# Atlas — Architektur-Uebersicht

## 4-Schichten-Architektur

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Mobile App)                 │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐ │
│  │ Tab 1:   │  │ Tab 2:       │  │ Tab 3:            │ │
│  │ Atlas KI │  │ Uebungs-DB   │  │ Wissensarchiv     │ │
│  │ Coach    │  │ (Gymnify)    │  │ (RAG-Basis)       │ │
│  └────┬─────┘  └──────┬───────┘  └─────────┬─────────┘ │
│       │               │                    │            │
│  ┌────┴───────────────┴────────────────────┴──────────┐ │
│  │         Logbuch / Training Logger                   │ │
│  │    (Set-Tracking, RPE, Haltezeiten, Fortschritt)   │ │
│  └─────────────────────┬───────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────┘
                         │ REST/GraphQL
┌────────────────────────┼─────────────────────────────────┐
│                    API LAYER                              │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌────────┐ ┌─────────────┐ │
│  │ Auth │ │ Plan │ │ Log  │ │ Uebung │ │ FormAnalyse │ │
│  │ API  │ │ API  │ │ API  │ │ API    │ │ API         │ │
│  └──┬───┘ └──┬───┘ └──┬───┘ └───┬────┘ └──────┬──────┘ │
└─────┼────────┼────────┼─────────┼──────────────┼─────────┘
      │        │        │         │              │
┌─────┼────────┼────────┼─────────┼──────────────┼─────────┐
│     │     KI SERVICES │         │              │         │
│  ┌──┴──────────────────┴────────┴──┐  ┌───────┴───────┐ │
│  │ Claude API                      │  │ Vision AI     │ │
│  │ - Coaching Chat                 │  │ - MediaPipe   │ │
│  │ - RAG (Wissensarchiv → Context) │  │ - Pose Est.   │ │
│  │ - Auto-Beschreibung             │  │ - Winkel      │ │
│  │ - Plan-Generierung              │  │ - Symmetrie   │ │
│  └─────────────────────────────────┘  └───────────────┘ │
│  ┌────────────────┐  ┌───────────────────┐              │
│  │ Embedding Svc  │  │ Thumbnail Extract │              │
│  │ (text→vector)  │  │ (yt-dlp/oEmbed)  │              │
│  └────────────────┘  └───────────────────┘              │
└──────────────────────────────────────────────────────────┘
      │
┌─────┼────────────────────────────────────────────────────┐
│     │           DATENSCHICHT                             │
│  ┌──┴───────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │ PostgreSQL       │  │ pgvector     │  │ Object    │ │
│  │ (Supabase)       │  │ (Semantic    │  │ Storage   │ │
│  │                  │  │  Search)     │  │ (Videos,  │ │
│  │ - Users          │  │              │  │  Thumbs)  │ │
│  │ - Plaene         │  │ Wissens-     │  │           │ │
│  │ - Sessions       │  │ eintraege    │  │ S3/R2     │ │
│  │ - Log-Eintraege  │  │ .embedding   │  │           │ │
│  │ - Uebungen       │  │              │  │           │ │
│  │ - FormAnalysen   │  │              │  │           │ │
│  │ - Chat-History   │  │              │  │           │ │
│  └──────────────────┘  └──────────────┘  └───────────┘ │
└──────────────────────────────────────────────────────────┘
```

## Datenfluss: KI-Chat mit RAG

```
User-Frage
    │
    ▼
[Embedding generieren] ──→ text-embedding-3-small
    │
    ▼
[pgvector Similarity Search] ──→ Top-5 relevante Wissens-Eintraege
    │
    ▼
[Context zusammenstellen]
    │  - System Prompt (Atlas-Persoenlichkeit)
    │  - RAG-Context (Studien, Plaene, Notizen)
    │  - User Logbuch (letzte 5 Sessions)
    │  - Chat-History (letzte 10 Nachrichten)
    │
    ▼
[Claude API] ──→ Antwort mit Quellenangabe
    │
    ▼
[Antwort + Quellen anzeigen]
```

## Datenfluss: Form-Check

```
Video-Upload
    │
    ▼
[Object Storage] ──→ video_url
    │
    ▼
[MediaPipe Pose Estimation]
    │  - 33 Koerper-Landmarks pro Frame
    │  - Confidence Score pro Landmark
    │
    ▼
[Gelenkwinkel berechnen]
    │  - Schulter-Winkel (Flexion/Extension)
    │  - Ellbogen-Winkel
    │  - Hueft-Winkel
    │  - Knie-Winkel
    │
    ▼
[Symmetrie-Score]
    │  - Links vs. Rechts Vergleich
    │  - Abweichung in Grad
    │
    ▼
[Claude Vision API] ──→ Coaching-Feedback
    │  - Input: Keypoints + Winkel + Uebungs-Referenz
    │  - Output: Verbesserungen, Cues, naechste Progression
    │
    ▼
[Video-Overlay generieren]
    │  - Skeleton-Overlay
    │  - Winkel-Anzeige
    │  - Symmetrie-Linien
    │
    ▼
[Ergebnis speichern + anzeigen]
```

## Tech-Stack Entscheidungen

| Komponente | Technologie | Begruendung |
|------------|-------------|-------------|
| Frontend | React Native (Expo) | Cross-Platform, groesste Community, Expo fuer schnelles Prototyping |
| Backend | Supabase (hosted) | Auth + DB + Storage + Realtime in einem, kostenloser Tier fuer MVP |
| KI Chat | Claude API (Anthropic) | Bestes Reasoning, System-Prompt-Treue, Caching fuer Kontext |
| Vision | MediaPipe + Claude Vision | MediaPipe: lokal auf Device (schnell), Claude Vision: Coaching-Interpretation |
| Embeddings | OpenAI text-embedding-3-small | Standard, 1536 dim, guenstig, pgvector-kompatibel |
| Search | pgvector (in Supabase) | Kein extra Service noetig, direkt in PostgreSQL |
| Medien | Supabase Storage | Integriert, CDN, S3-kompatibel |
