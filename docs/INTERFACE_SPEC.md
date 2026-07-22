# 📐 Commercial V2 Interface Architecture Specification

## 1. Overview
The Commercial V2 Interface is a high-performance, modular tracking hub designed for elite athletes. It transforms the legacy logbook from a static data-entry tool into a dynamic, AI-driven coaching ecosystem. The architecture follows the **Gymnifi Reference Style**: modular, hyper-flexible, and designed for zero-latency interaction.

### Core Objectives
- **Zero Friction:** Minimal clicks to log data during high-intensity sets.
- **Cognitive Offloading:** AI (Atlas Coach) handles the complex biomechanical analysis; the user focuses on performance.
- **Adaptive UI:** The interface changes based on the exercise type (Isometric vs. Weighted) and the athlete's physical state (Pain/Energy).

---

## 2. Layout Architecture

### 2.1. The Modular Shell
The UI is structured as a series of nested shells to ensure stability and performance:
- **Root Shell:** Theme provider, Global State (ZNS/Recovery), and Navigation.
- **Contextual Shell:** Dynamic headers and breadcrumbs (e.g., Plan $\rightarrow$ Day $\rightarrow$ Block).
- **Module Canvas:** The central area where "Widgets" are injected based on the current view.

### 2.2. Component Tree
```text
App
└── Layout Shell
    ├── Navigation Rail (Global access to Dashboard, Plans, Library, Profile)
    └── Main Canvas
        ├── Dashboard View (ZNS Status, Weekly Volume, Recovery Heatmap)
        ├── Plan Explorer (Plan selection $\rightarrow$ Day selection)
        └── Workout Engine (The Core Logbook)
            ├── Block Container
            │   └── Exercise Module
            │       ├── Header (Exercise Name, Bio-Hack Info)
            │       ├── Adaptive Input Grid (Sets/Reps/RPE/Quality)
            │       ├── Real-time Safety Alerts (Kill-switch / Lever Mods)
            │       └── Active Timer (Rest period integration)
            └── Session Summary (Feeling, Energy, Pain logs $\rightarrow$ Atlas Analysis)
```

---

## 3. State Management Strategy

### 3.1. Hybrid State Model
We utilize a three-tier state management system to balance speed and persistence:

| Tier | Tool | Purpose | Scope |
| :--- | :--- | :--- | :--- |
| **Global State** | Zustand / Redux | User Profile, API Keys, ZNS Recovery Status | Application-wide |
| **Session State** | React Context / Local State | Active Workout, Temporary Set Data, Timer | Workout Session |
| **Ephemeral State** | Component Local State | Hover states, Input focus, Tooltips | Component level |

### 3.2. Data Flow (The Feedback Loop)
1. **Input:** User logs a set $\rightarrow$ $\text{Session State}$ updated.
2. **Trigger:** Pain slider $\ge 4 \rightarrow$ $\text{Safety Engine}$ triggers `KillSwitch`.
3. **Analysis:** $\text{Session Summary}$ $\rightarrow$ `AtlasService` $\rightarrow$ $\text{Knowledge Base}$ $\rightarrow$ $\text{Feedback UI}$.

---

## 4. Technical Component Specifications

### 4.1. Adaptive Input Grid
The input grid must mutate based on the `ExerciseType` metadata from the library:
- **ISOMETRIC/ECCENTRIC:** `Duration (s)` and `Quality (1-10)` inputs.
- **WEIGHTED:** `Weight (kg)` and `RPE` inputs.
- **MOBILITY:** `Duration (s)` and `Comfort Level`.

### 4.2. The Safety Engine (Bio-Hack UI)
Integrated directly into the exercise module:
- **Pain Kill-Switch:** If `Psoas/LWS` pain exceeds threshold, a high-visibility red alert overrides the workout.
- **Lever Modification:** Logic-driven suggestions (e.g., "Shorter lever arm if pain > 3") rendered as orange warnings.
- **Bio-Hack Tooltips:** Dynamic highlights for `HFM`, `ATP`, and `Cluster` sets.

### 4.3. Atlas Analysis Integration
The "Analyze with ATLAS" trigger initiates a RAG (Retrieval-Augmented Generation) call:
- **Payload:** `{ current_workout, user_profile, session_summary, zns_log }`.
- **Output:** Structured markdown analysis + "Chips" (suggested adjustments for the next session).

---

## 5. Design Tokens & UX
- **Theme:** Deep Space Black (`#000000`) with Primary Accent (`#C0C0C0` / Metallic gold or similar high-contrast).
- **Typography:** Monospaced fonts for data inputs (precision), Bold sans-serif for headers (authority).
- **Interactions:** 
    - Slide-in animations for exercise detail expansion.
    - Pulse effects for safety alerts.
    - Haptic-style feedback for "Set Completion".
