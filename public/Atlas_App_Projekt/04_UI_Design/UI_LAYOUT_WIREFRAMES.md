# Atlas — UI-Layout & Wireframes

Alle Hauptscreens als ASCII-Wireframe + Layout-Beschreibung. Design-System-Tokens und Usability-Prinzipien siehe Ende dieses Dokuments.

---

## Design-System (kurz)

**Farbpalette** (Dark-First, schickes Sport-Premium-Feeling):

```
Primary:       #00D4FF  (Atlas-Cyan)  — Action, CTAs
Primary-Dark:  #0099BB
Background:    #0A0E1A  (Deep Night Blue)
Surface:       #131927
Surface-Hi:    #1C2436
Text:          #FFFFFF
Text-Muted:    #8A92A6
Success:       #4ADE80
Warning:       #FBBF24
Danger:        #F87171
Border:        #2A3245
```

**Typography**:
- Headline: Inter Bold, 28–32px
- Body: Inter Regular, 16px
- Small/Caption: Inter Medium, 13px

**Spacing-System**: 4px-Grid (`4, 8, 12, 16, 20, 24, 32, 40, 56`)
**Radius**: 12px (Cards), 24px (Buttons), 999px (Pills)
**Schatten**: keine (Dark UI ohne — stattdessen Border + helle Surfaces)

---

## Screen 1: LoginScreen

```
┌────────────────────────────────────────┐
│ 🌑 Status-Bar (transparent)            │
├────────────────────────────────────────┤
│                                        │
│            🟦 ATLAS                    │
│         (großes Logo, animiert)        │
│                                        │
│      "Dein KI-Calisthenics-Coach"      │
│                                        │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ ✉  Email                          │  │  ← TextInput, autoFocus
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🔒 Passwort                       │  │  ← TextInput, secureTextEntry
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │       Einloggen   (cyan)          │  │  ← Primary Button, Disabled bis valid
│  └──────────────────────────────────┘  │
│                                        │
│        — oder —                        │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │     🍎 Mit Apple anmelden          │  │
│  └──────────────────────────────────┘  │
│  ┌──────────────────────────────────┐  │
│  │     G  Mit Google anmelden        │  │
│  └──────────────────────────────────┘  │
│                                        │
│      Noch kein Konto?  Registrieren    │  ← Link
│                                        │
└────────────────────────────────────────┘
```

**Interaktion**: Email-Validation live (zod), Passwort-Strength-Indicator beim Tippen. Apple/Google öffnen NativeAuth-Sheet.

---

## Screen 2: Dashboard (nach Login)

```
┌────────────────────────────────────────┐
│  Hi Laurenz 👋                  🔔 ⚙   │  ← Header: Name + Notif + Settings
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🔥 12 Tage Streak                 │  │  ← Streak-Card mit Flammen-Icon
│  │ Heute: Push-Day (45 min)          │  │
│  │ ┌────────────────────────────┐    │  │
│  │ │   TRAINING STARTEN  →      │    │  │  ← Primary CTA
│  │ └────────────────────────────┘    │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Letzte Session                        │
│  ┌──────────────────────────────────┐  │
│  │ Pull-Day · 38 min · RPE 7.5      │  │
│  │ Volume: 1.245 kg                 │  │
│  │ [████████████░░░░] +12% vs LW    │  │  ← Progress vs vorige Woche
│  └──────────────────────────────────┘  │
│                                        │
│  Schnellzugriff                        │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐  │
│  │ 📹 Form │ │ 💬 KI    │ │ 📚 Wissen│  │  ← Touch-Cards 3-Spalt
│  │  Check  │ │  Coach   │ │  Archiv  │  │
│  └─────────┘ └─────────┘ └──────────┘  │
│                                        │
│  Wochen-Volumen                        │
│  ┌──────────────────────────────────┐  │
│  │  📊 [Chart-Visualisierung]        │  │  ← Victory Chart 7d
│  └──────────────────────────────────┘  │
│                                        │
├────────────────────────────────────────┤
│  🏠 Home    💪 Übungen    📚 Wissen    │  ← TabBar
└────────────────────────────────────────┘
```

---

## Screen 3: AtlasCoachScreen (Tab 1, expandiert)

```
┌────────────────────────────────────────┐
│  Atlas KI Coach                  ✏ 🗑   │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🤖 Atlas (Bot-Avatar)            │  │  ← Bot-Message Bubble
│  │ Hi! Was möchtest du heute        │  │
│  │ trainieren?                      │  │
│  └──────────────────────────────────┘  │
│                                        │
│                ┌────────────────────┐  │  ← User-Message rechts-bündig
│                │ Plan für Push-Day  │  │
│                │ mit Front-Lever-   │  │
│                │ Progression        │  │
│                └────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🤖 OK, hier dein Push-Day:        │  │
│  │                                  │  │
│  │ 1. Pseudo-Planche-Push-Up        │  │  ← Streaming-Text
│  │    4×8 @ RPE 7                   │  │
│  │ 2. Pike-Push-Up                  │  │
│  │    3×10 @ RPE 8                  │  │
│  │ ...                              │  │
│  │                                  │  │
│  │ Quellen: 📖 Front-Lever-Studie   │  │  ← Source-Links
│  │          📖 Eigene Notiz "Push"  │  │
│  │ [Plan übernehmen →]              │  │  ← CTA-Button
│  └──────────────────────────────────┘  │
│                                        │
├────────────────────────────────────────┤
│  ┌──────────────────────────────┬───┐ │
│  │ Frag Atlas...                │🎤 │ │  ← Input mit Voice-Toggle
│  └──────────────────────────────┴───┘ │
└────────────────────────────────────────┘
```

**Interaktion**:
- Voice-Input via expo-speech-to-text → Whisper
- Atlas-Bubble streamt token-by-token (typewriter-Animation)
- Quellen-Box am Ende jeder Antwort, klickbar → öffnet WissensEintrag-Detail
- "Plan übernehmen" → Modal mit Wochentag-Auswahl

---

## Screen 4: FormCheckScreen

```
┌────────────────────────────────────────┐
│  ← Form-Check                          │
├────────────────────────────────────────┤
│  Übung wählen:                         │
│  ┌──────────────────────────────────┐  │
│  │ 🔻 Front-Lever (Tucked)          │  │  ← Dropdown
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  │     [LIVE-KAMERA-PREVIEW]        │  │  ← Camera-View
│  │       9:16 Aspect-Ratio          │  │
│  │                                  │  │
│  │     🔴 0:08 / 0:15               │  │  ← Recording-Indicator
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Tipps:                                │
│  • Stelle Kamera in Hüfthöhe auf       │
│  • Seitliche Perspektive (90°)         │
│  • Helle Umgebung                      │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ ⏺  AUFNAHME STARTEN              │  │  ← Big-Red-Button
│  └──────────────────────────────────┘  │
│                                        │
│  Oder Video aus Galerie:               │
│  [ 📁 Video hochladen ]                │
│                                        │
└────────────────────────────────────────┘
```

**Während Analyse-Phase**:
```
┌────────────────────────────────────────┐
│  Analysiere Form...                    │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  ⚙  Pose-Estimation läuft         │  │  ← Step-Indicator
│  │  ✓  Video hochgeladen             │  │
│  │  ⚙  Gelenkwinkel berechnen         │  │
│  │  ⏳ KI-Feedback (15s)              │  │
│  │  ⏳ Annotation                     │  │
│  └──────────────────────────────────┘  │
│                                        │
│  [████████░░░░] 60%                    │
│                                        │
│  Geschätzte Restzeit: 18s              │
└────────────────────────────────────────┘
```

**Result-Screen**:
```
┌────────────────────────────────────────┐
│  ← Form-Check Ergebnis           ⤴ Teilen │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  [ANNOTIERTES VIDEO PLAYER]      │  │  ← Mit Skelett-Overlay
│  │  Play ▶ ════════════ 0:00/0:08   │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Form-Score:           Symmetrie:      │
│  ╭─────╮               ╭─────╮         │
│  │ 78  │               │ 92  │         │  ← Score-Ringe (Donut)
│  ╰─────╯               ╰─────╯         │
│  (gut)                 (sehr gut)      │
│                                        │
│  Top-Verbesserungen:                   │
│  ┌──────────────────────────────────┐  │
│  │ 1️⃣  Hüfte etwas tiefer           │  │
│  │     Aktuell: 165° → Soll: ~180°  │  │
│  │ 2️⃣  Schulter-Protraktion fehlt    │  │
│  │ 3️⃣  Knie leicht beugen für Tuck  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  Detail-Coaching von Atlas →     │  │  ← CTA: öffnet Chat mit Kontext
│  └──────────────────────────────────┘  │
└────────────────────────────────────────┘
```

---

## Screen 5: UebungsDatenbankScreen (Tab 2)

```
┌────────────────────────────────────────┐
│  Übungen                       ➕      │  ← Plus = Neue Übung
├────────────────────────────────────────┤
│  ┌──────────────────────────────────┐  │
│  │ 🔍 Suchen...                     │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Filter: ●Push ○Pull ○Legs ○Skill     │  ← Pill-Filter
│                                        │
│  ┌─────────────┐ ┌─────────────┐      │  ← 2-Spalten-Grid
│  │ [Thumbnail] │ │ [Thumbnail] │      │
│  │             │ │             │      │
│  │ Pseudo-     │ │ Diamond-    │      │
│  │ Planche     │ │ Push-Up     │      │
│  │ ⭐⭐⭐⭐⭐ 8/10│ │ ⭐⭐⭐ 6/10   │      │
│  └─────────────┘ └─────────────┘      │
│                                        │
│  ┌─────────────┐ ┌─────────────┐      │
│  │ [Thumbnail] │ │ [Thumbnail] │      │
│  │ Pike-       │ │ Handstand   │      │
│  │ Push-Up     │ │ Push-Up     │      │
│  └─────────────┘ └─────────────┘      │
│                                        │
│  [Mehr laden...]                       │
└────────────────────────────────────────┘
```

**Tap auf Card → Detail-View**:
```
┌────────────────────────────────────────┐
│  ← Pseudo-Planche-Push-Up      ⭐ ✏    │
├────────────────────────────────────────┤
│  ┌──────────────────────────────────┐  │
│  │  [Video Player ▶]                │  │
│  │  Source: YouTube                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Push · Brust + Schultern · 8/10       │
│                                        │
│  Beschreibung:                         │
│  Hände schulterbreit vor den Hüften,   │
│  Körper nach vorne lehnen...           │
│                                        │
│  Coaching-Cues:                        │
│  ✓ Schulter über Handgelenk            │
│  ✓ Core aktiv halten                   │
│  ✓ Ellbogen nahe am Körper             │
│                                        │
│  Progression von: [Push-Up]            │
│  Progression zu:  [Pseudo-Planche-Hold]│
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  ➕ In heutigen Plan einfügen     │  │
│  └──────────────────────────────────┘  │
└────────────────────────────────────────┘
```

---

## Screen 6: WissensArchivScreen (Tab 3)

```
┌────────────────────────────────────────┐
│  Wissensarchiv                ➕ 🔍    │
├────────────────────────────────────────┤
│  Typ: ●Alle ○Plan ○Studie ○Notiz       │
│                                        │
│  Tags: #planche  #handstand  #mobility │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 📋 Push-Pull-Legs Split           │  │
│  │    Plan · 12 Wochen · 2026-04     │  │
│  │    Pseudo-Planche-Fokus           │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 📖 Hypertrophy-Volume Studie      │  │
│  │    Studie · Schoenfeld 2025        │  │
│  │    Tags: #volume #frequenz         │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 📝 Notiz: Front-Lever Gefühl      │  │
│  │    2026-04-22                      │  │
│  └──────────────────────────────────┘  │
│                                        │
└────────────────────────────────────────┘
```

---

## Screen 7: TrainingsLogbuchScreen (während Training)

```
┌────────────────────────────────────────┐
│  Push-Day · Set 2 von 4         ⏱ 18:42│
├────────────────────────────────────────┤
│                                        │
│  Pseudo-Planche-Push-Up                │
│  ┌──────────────────────────────────┐  │
│  │  [Übungs-Video Player]            │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  Reps:    [ - ]  8  [ + ]         │  │  ← Stepper-Buttons
│  │  RPE:     [────●──────] 7.5       │  │  ← Slider
│  │  Notiz:   _______________          │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  ✓ SET SPEICHERN                 │  │  ← Primary-Button
│  └──────────────────────────────────┘  │
│                                        │
│  Pause-Timer (nach Save):              │
│  ╭──────────────╮                       │
│  │     0:90      │                       │  ← Countdown-Ring
│  ╰──────────────╯                       │
│                                        │
│  Heutiger Verlauf:                     │
│  ✓ Set 1: 10 reps @ RPE 7              │
│  ● Set 2: aktiv                        │
│  ○ Set 3                               │
│  ○ Set 4                               │
│                                        │
└────────────────────────────────────────┘
```

---

## Navigation-Hierarchie

```
[LoginScreen] (Stack-Root)
     │
     ▼ (nach Login)
[TabNavigator]
     ├─ Tab 1: KI-Coach (Stack)
     │       ├─ ChatScreen
     │       ├─ PlanDetailScreen
     │       └─ FormCheckScreen (modal)
     │
     ├─ Tab 2: Übungs-DB (Stack)
     │       ├─ ExerciseListScreen
     │       ├─ ExerciseDetailScreen
     │       └─ ExerciseEditScreen (modal)
     │
     └─ Tab 3: Wissensarchiv (Stack)
             ├─ KnowledgeListScreen
             ├─ KnowledgeDetailScreen
             └─ NewKnowledgeScreen (modal)

[TrainingsLogbuchScreen] — Full-Screen-Modal, getriggert vom Dashboard
[SettingsScreen]         — als Stack-Push von Header-Icon
```

---

## Usability-Prinzipien

| Prinzip | Anwendung |
|---|---|
| **One Tap Reach** | Häufige Aktionen (Training starten, Set loggen) als Big-Buttons unten erreichbar |
| **No Lost Data** | Alle Inputs werden lokal sofort gespeichert (Optimistic-UI), Sync später |
| **Offline-First** | Logbuch funktioniert vollständig offline, syncronisiert beim Reconnect |
| **Voice-Friendly** | Chat + Set-Loggen unterstützen Voice-Input (`expo-speech-recognition`) |
| **Dark-First** | Standard Dark-Mode (Sport-App-Use-Case ≠ Bürogebrauch), Light optional |
| **Haptic Feedback** | Erfolg = `Haptics.notificationAsync(Success)`, Error = ErrorPattern |
| **Skeleton-Loading** | Statt Spinner → Skeleton-Cards für gefühlte Geschwindigkeit |
| **Empty States** | Jeder leere Screen hat erklärenden Text + Primary-Action ("Erste Übung hinzufügen") |
| **Smooth Transitions** | 200ms ease-out, Reanimated für 60fps |
| **Touch Targets ≥ 44pt** | Apple/Material Guidelines, kein Element kleiner |
| **Error Recovery** | Bei API-Fehler: friendly-Toast + Retry-Button, kein blank-Screen |
| **Onboarding** | First-Run: 3-Slide-Walkthrough (Form-Check, KI-Coach, Logbuch), skipbar |

---

## Accessibility (A11y)

- Screen-Reader-Labels auf allen Interactives (`accessibilityLabel`)
- Color-Contrast WCAG-AA (verifiziert mit Stark-Tool)
- Dynamic-Type-Support (User kann Schrift vergrößern)
- High-Contrast-Variante des Themes
- Touch-Target-Größe ≥ 44pt
- Lottie-Animationen pausieren wenn `Reduce Motion` aktiv

---

## Empfohlene Tools für UI-Design

| Aufgabe | Tool | Warum |
|---|---|---|
| High-Fidelity-Mockups | Figma | Industriestandard, freie Pläne ausreichend |
| Wireframes (Low-Fi) | Excalidraw | Schnell, Sketch-Look |
| Icons | Phosphor Icons / Lucide | Open-Source, RN-Komponente verfügbar |
| Illustrationen | unDraw / Storyset | Free, Brand-Color-anpassbar |
| Lottie-Animations | LottieFiles | Free-Tier, ready-made Sport-Animationen |
| Color-Palette | Coolors.co | Quick-Generation + Contrast-Check |
| Typography-Test | Modern-Font-Stacks | Web-Safe-Fonts |
| User-Testing | Maze (free) | Remote-User-Tests, Heatmaps |
