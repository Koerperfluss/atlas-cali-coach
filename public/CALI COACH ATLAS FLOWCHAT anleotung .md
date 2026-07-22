<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# bitte erstelle mir sinnvollen aufbau flowchart fieser app

Ja: Für **Atlas Cali** ist ein Hub-and-Spoke-Flow mit `MainHub` als UI-Orchestrator und `SessionManager` als zentrale Laufzeitlogik sinnvoll; die vier Primärbereiche sind `Coach`, `Logbook`, `Database` und `Overview`, ergänzt um `ZNSManager`, `SSCEngine`, `ExerciseDB`, `ProfileManager` und die Vision-Schicht mit Kill-Switch.[^1]
Die Struktur unten priorisiert exakt die im Text genannten Engpässe: `SessionManager -> MainHub`, Live-Data-Flow Frontend/Backend, Vision-AI-Kill-Switch und Performance-Dashboard.[^1]

## Lösung

```mermaid
flowchart TD
    A[App Start / PWA Boot] --> B[ModularShell]
    B --> C[MainHub]

    C --> C1[Coach Tab]
    C --> C2[Logbook Tab]
    C --> C3[Database Tab]
    C --> C4[Overview Tab]

    %% zentrale Runtime
    C --> D[SessionManager]
    D --> E[ZNSManager]
    D --> F[SSCEngine]
    D --> G[LogbookContext]
    D --> H[ProfileManager]

    %% Coach
    C1 --> I[AtlasAICoach]
    I --> E
    I --> F
    I --> J[Knowledge Base / Exercise Logic]
    I --> K[Chat API]
    I --> L[Adaptive Recommendations]

    %% Logbook
    C2 --> M[LogbookGrid]
    C2 --> N[ExerciseInput]
    C2 --> O[Timer]
    C2 --> P[SessionSummary]

    M --> G
    N --> G
    O --> G
    P --> D

    G --> D
    N --> Q[Set Complete / Pain / Quality / Load / Reps]
    Q --> D

    %% Database
    C3 --> R[ExerciseDB View]
    R --> S[Biomech Tags]
    R --> T[Media / Exercise Details]
    R --> U[Exercise API]
    U --> D

    %% Overview
    C4 --> V[PerformanceDashboard]
    V --> E
    V --> F
    V --> D
    V --> W[ZNS Curves]
    V --> X[SSC Efficiency]
    V --> Y[Readiness / Status Tiles]

    %% Vision
    C --> Z[VisionInterface]
    Z --> ZA[Video / Camera Input]
    ZA --> ZB[Joint Angle / Form Analysis]
    ZB --> ZC[Vision Feedback]
    ZC --> D
    ZB --> ZD[Kill-Switch]
    ZD --> D
    ZD --> M

    %% APIs
    K --> K1[/api/v1/chat/]
    D --> K2[/api/v1/session/]
    R --> K3[/api/v1/exercise/]

    %% Ergebnisfluss
    E --> L
    F --> L
    D --> V
    D --> P
```


## Umsetzung

Die fachlich saubere Reihenfolge ist: `ModularShell -> MainHub -> SessionManager -> Domain Engines`, weil dein Text `MainHub` als zentrale UI mit 4 Tabs und `SessionManager` als noch einzuhängende Workout-State-Logik beschreibt.[^1]
`Logbook` ist der operative Eingabepfad, `Overview` der analytische Ausgabepfad, `Coach` der adaptive Entscheidungs-Pfad und `Database` der statische Wissens-/Übungs-Pfad.[^1]

## Grenzen

Offiziell belegt sind die Module, Tabs, APIs und offenen Aufgaben; nicht vollständig verifizierbar ist die exakte interne Event-Reihenfolge zwischen `VisionInterface`, `AtlasAICoach` und `SessionManager`, weil der Text dafür nur Teilhinweise und Stubs nennt.[^1]
Die konkrete Priorisierung oben ist daher eine technische Schlussfolgerung auf Basis der vorhandenen Komponenten und der dokumentierten Next Steps.[^1]

<div align="center">⁂</div>

[^1]: paste.txt

