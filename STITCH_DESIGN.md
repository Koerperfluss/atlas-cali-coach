# STITCH DESIGN SYSTEM (V1.0)

> [!NOTE]
> **Project**: Cali-Logbook / Gymnify (92kg Optimized)
> **Author**: Sascha Lagler
> **Stack**: SwiftData, SwiftUI 6.0, React+Vite, Gemini 2.0 (Vision RAG)
> **Last Sync**: Mon Apr  6 00:35:01 CEST 2026

## 🎨 Design Language (Tokens)

- **Primary Color**: `gymnasticsOrange` (#FF7300)
- **Background**: `darkBackground` (#0D1219)
- **Accents**: `readyGreen` (#00FF00), `warningOrange` (#FFA500), `failRed` (#FF0000)
- **Glassmorphism**: White opacity 0.05 - 0.1

## 🧱 Key SwiftUI Components (Core Logic)

### UI Components (SwiftUI)

```swift
struct MetricIndicator: View {
    let title: String
    let value: String
    let color: Color
    
    var body: some View {
        VStack(spacing: 4) {
            Text(title.uppercased())
                .font(.system(size: 9, weight: .black, design: .rounded))
                .tracking(1)
                .foregroundColor(.secondary)
            Text(value)
                .font(.system(size: 18, weight: .heavy, design: .monospaced))
                .foregroundColor(color)
                .cyberGlow(color: color, opacity: 0.4)
        }
    }
}
```

### Prilepin Calculator (Logic)

```typescript
import type { PrilepinResult, BlockType } from '../types/coach';

interface PrilepinInput {
  maxHold_seconds: number;
  goal: "strength" | "hypertrophy";
  phase: BlockType;
  withBand?: boolean;
}

/**
 * Calculates isometric training parameters based on Steven Low's Prilepin tables.
 * Includes Windsurf's proposed Coefficient Formula for band assistance.
 */
export function calculatePrilepin(input: PrilepinInput): PrilepinResult {
  let effectiveMax = input.maxHold_seconds;

  // WINDSURF-INPUT: Coefficient Formula for band assistance
  if (input.withBand) {
    effectiveMax = Math.round(input.maxHold_seconds * 0.5);
  }

  // HARD RULE: < 5s -> Regression
  if (effectiveMax < 5) {
    return {
      holdTime_seconds: 0,
      sets: 0,
      totalTUT_seconds: 0,
      restBetweenSets_seconds: 0,
      rpe_target: 0,
      needsRegression: true,
    };
  }
  // ... (rest of logic)
}
```

## 📱 App Screens & Agents

### Screen: Coaching Assistant (Loki/Atlas)

Zentrale Intelligenz-Schnittstelle der App. Teilsysteme:

1. **Agent (Advice)**: Klinische KI-Beratung.
2. **Training (Plan)**: 5-5-5 Logging.
3. **Archive (Logic)**: Historische Daten & Progression.

---

> [!TIP]
> Kopiere diesen Text in STITCH (3.1 Pro Thinking).

[STITCH Project Link](https://stitch.withgoogle.com/projects/3072411636997865471)
