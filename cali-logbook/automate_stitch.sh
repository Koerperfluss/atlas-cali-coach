#!/bin/bash

# automate_stitch.sh - Gymnify Pro (Cali-Logbook) Sync Tool
# Sascha Lagler | 92kg Baseline Automation

OUTPUT="STITCH_DESIGN.md"
IOS_VIEWS="ios/Gymnify/AppPrototype/Views"
WEB_UTILS="src/utils"

echo "🚀 Starting App-Ready Sync for Stitch..."

cat <<EOF > $OUTPUT
# DESIGN.md - Cali-Logbook (Gymnify Pro)
> [!NOTE]
> **Project**: Cali-Logbook / Gymnify (92kg Optimized)
> **Author**: Sascha Lagler
> **Stack**: SwiftData, SwiftUI 6.0, React+Vite, Gemini 2.0 (Vision RAG)
> **Last Sync**: $(date)

## 🎨 Design Language (Tokens)
- **Primary Color**: \`gymnasticsOrange\` (#FF7300)
- **Background**: \`darkBackground\` (#0D1219)
- **Accents**: \`readyGreen\` (#00FF00), \`warningOrange\` (#FFA500), \`failRed\` (#FF0000)
- **Glassmorphism**: White opacity 0.05 - 0.1

## 🧱 Key SwiftUI Components (Core Logic)

EOF

# Extract MetricIndicator from Components.swift or similar
if [ -f "$IOS_VIEWS/Components.swift" ]; then
    echo "📦 Extracting SwiftUI Components..."
    echo "### UI Components (SwiftUI)" >> $OUTPUT
    echo '```swift' >> $OUTPUT
    grep -A 15 "struct MetricIndicator" "$IOS_VIEWS/Components.swift" >> $OUTPUT
    echo '```' >> $OUTPUT
fi

if [ -f "$WEB_UTILS/prilepinCalculator.ts" ]; then
    echo "📊 Adding Prilepin Logic..."
    echo "### Prilepin Calculator (Logic)" >> $OUTPUT
    echo '```typescript' >> $OUTPUT
    cat "$WEB_UTILS/prilepinCalculator.ts" | head -n 30 >> $OUTPUT
    echo '```' >> $OUTPUT
fi

# Multi-Agent Status
echo -e "\n## 📱 App Screens & Agents" >> $OUTPUT
echo "### Screen: Coaching Assistant (Loki/Atlas)" >> $OUTPUT
echo "Zentrale Intelligenz-Schnittstelle der App. Teilsysteme:" >> $OUTPUT
echo "1. **Agent (Advice)**: Klinische KI-Beratung." >> $OUTPUT
echo "2. **Training (Plan)**: 5-5-5 Logging." >> $OUTPUT
echo "3. **Archive (Logic)**: Historische Daten & Progression." >> $OUTPUT

echo -e "\n---" >> $OUTPUT
echo "> [!TIP]" >> $OUTPUT
echo "> Kopiere diesen Text in STITCH (3.1 Pro Thinking)." >> $OUTPUT
echo "https://stitch.withgoogle.com/projects/3072411636997865471" >> $OUTPUT

echo "✅ $OUTPUT updated and ready for Stitch!"
