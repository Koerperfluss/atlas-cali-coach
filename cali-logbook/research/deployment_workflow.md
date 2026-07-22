# Guide: Visuelle Oberfläche & Funktionen an Gemini/Antigravity anweisen

Um die besten Ergebnisse beim Transfer deiner Ideen in die **Cali-Logbook App** zu erhalten, folge diesem Workflow. Dies hilft mir, genau den SwiftUI-Code zu schreiben, den du brauchst.

## 1. Das 5P-Schema (Die Sprache für Gemini)

Wenn du eine neue Funktion oder ein UI-Element (z.B. einen neuen Progression-Toggle) möchtest, beschreibe es mir in einer Markdown-Datei oder direkt im Chat nach diesem Schema:

| Punkt | Beschreibung | Beispiel |
| :--- | :--- | :--- |
| **Purpose** | Warum brauchen wir das? | "Psoas-Warnung im Workout-Tracker anzeigen." |
| **Principles** | Welche Regeln gelten? | "Grelle Farben bei Gefahr, sanfte Übergänge." |
| **Process** | Wie ist der Ablauf? | "RPE Eingabe > Check Psoas > Alert Fenster." |
| **Palette** | Welche Farben/Icons? | "Rot (systemRed), Lucide Icon: AlertTriangle." |
| **Prototype** | Wo soll es hin? | "In die `WorkoutTrackerView` über den Timer." |

## 2. Visuelle Informationen sammeln

Da ich deine Screenshots nicht direkt "sehen" kann wie ein Mensch (außer über den Browser-Subagent oder explizite Pfade), nutze diese Tricks:

- **Farben**: Nenne mir Hex-Codes oder SwiftUI-Standardfarben (z.B. `.systemGray6`).
- **Layout**: Nutze Begriffe wie "VStack" (vertikal), "HStack" (horizontal) oder "Grid".
- **Icons**: Wir nutzen meistens SFSymbols. Sag mir einfach: "Ein Icon für Herzfrequenz" (-> `heart.fill`).

## 3. Der Rückweg: Von Web zu iOS

Wenn du im Web-Teil (`src/`) etwas geändert hast (z.B. eine neue Formel in `autoregulation.ts`):

1. **Sag mir**: "Übertrage die neue Formel X aus der TS-Datei in die `ScientificEngine.swift`."
2. **Ich erledige den Rest**: Ich schreibe den Swift-Code so, dass er in deine iOS-Umgebung passt.

## 4. Deployment-Fix (Xcode auf iPhone)

Wenn Xcode "nicht funktioniert", liegt es meist an diesen drei Dingen:

1. **Team**: Öffne Xcode > Klicke oben links auf das Projekt (Blaues Icon) > "Signing & Capabilities" > Wähle unter "Team" dein Profil aus.
2. **Bundle-ID**: Sie muss weltweit eindeutig sein (z.B. `com.sascha.Gymnify.v1`). Ändere sie in Xcode, falls eine Fehlermeldung kommt.
3. **Vertrauen**: Wenn die App installiert ist, aber nicht startet: iPhone "Einstellungen" > "Allgemein" > "VPN & Geräteverwaltung" > Dein Profil "Vertrauen".

---
> [!TIP]
> Du kannst mir auch einen Pfad zu einem Bild auf deinem Desktop geben, dann versuche ich, die Struktur daraus abzuleiten.
