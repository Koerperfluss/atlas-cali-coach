# DESIGN.md - Cali-Logbook (Gymnify Pro)
> [!NOTE]
> **Project**: Cali-Logbook / Gymnify (92kg Optimized)
> **Author**: Sascha Lagler
> **Stack**: SwiftData, SwiftUI 6.0, React+Vite, Gemini 2.0 (Vision RAG)

## 🎨 Design Language (Tokens)
- **Primary Color**: `gymnasticsOrange` (#FF7300) - Action-Buttons, Alerts.
- **Background**: `darkBackground` (#0D1219) - Deep navy/black surface.
- **Accents**: `readyGreen` (#00FF00), `warningOrange` (#FFA500), `failRed` (#FF0000).
- **Typography**: Rounded Sans-Serif (SF Pro Rounded).
- **Glassmorphism**: White opacity 0.05 - 0.1 for cards and containers.

## 🧱 Component Library

### 1. Metric Indicators (SwiftUI)
Visualisiert Echtzeit-Biometrie und Physik-Werte.

- **Props**: `title` (String), `value` (String), `color` (Color).
- **Code**:
```swift
struct MetricIndicator: View {
    let title: String, value: String, color: Color
    var body: some View {
        VStack {
            Text(title).font(.system(size: 10, weight: .bold)).foregroundStyle(.secondary)
            Text(value).font(.system(size: 14, weight: .bold)).foregroundStyle(color)
        }
    }
}
```

### 2. Action Card (SwiftUI)
Interaktive Kachel für Navigation (Chat, Vision).
- **Icon**: Dynamic SFSymbol (e.g. `brain.head.profile`).
- **Styles**: Border opacity 0.3, background 0.05.

### 3. Loki Agent Icons (React)
Zustandsabhängige Icons für das Multi-Agenten-System.
- **Roles**: orchestrator, fitness, health, clinical, research, learning.
- **Status**: working (pulse), done (fixed check), idle.

---

## 📱 App Screens

### Screen: [DashboardView](file:///Users/saschalagler/Desktop/PRojekte%20/ALT/cali%20plan/cali-logbook/ios/Gymnify/AppPrototype/Views/DashboardView.swift)
Zentrale Steuerrat für das Training.

- **Purpose**: Anzeige des aktuellen Fortschritts (Gate-Status) und ZNS-Bereitschaft.
- **Key Feature**: Das "Drehmoment-Dashboard" (Torque) zeigt die spezifische Belastung bei 92kg an.

### Screen: [ATLASCoachView](file:///Users/saschalagler/Desktop/PRojekte%20/ALT/cali%20plan/cali-logbook/ios/Gymnify/AppPrototype/Views/ATLASCoachView.swift)
Kontextsensitive KI-Interaktion.

- **Logic**: Integriert die `ScientificEngine`.
- **Interaction**: Nutzer stellt Fragen zu physikalischen Parametern (z.B. "Warum heute kein Max-Hold?").

### Screen: [Vision Analysis](file:///Users/saschalagler/Desktop/PRojekte%20/ALT/cali%20plan/cali-logbook/src/pages/AnalyseTab.tsx)
Automatisiertes Technik-Feedback via Kamera-Feed.

- **System**: Gemini 2.0 Flash Vision RAG.
- **Process**: Scannt die gesamte kinetische Kette und identifiziert "Weak Links".

---

## 🧠 Scientific Logic (Autoregulation)

### 1. The 92kg Baseline Formula
Das System rechnet alle Hebellängen (FL/Planche) auf 92kg Körpergewicht um.

- **Torque Formula**: `τ = L * m * g * cos(θ)`
- **Safety Factor**: `plancheNegativeIntensityFactor: 2.36` (Validated 92kg).

### 2. Psoas-Overload Multi-Agent Check
Drei Agenten prüfen parallel den "Hüftbeuger-Stress":
1. **Physical Agent**: Prüft `sorenessLevel >= 8`.
2. **Vision Agent**: Prüft Formverlust (breaking/failed).
3. **Recovery Agent**: Prüft Schlaf-Parameter.

---
> [!TIP]
> Kopiere diesen Text in STITCH, um Gemini alle Informationen über deine App-Teile ("App-Ready") beizubringen.
https://stitch.withgoogle.com/projects/3072411636997865471