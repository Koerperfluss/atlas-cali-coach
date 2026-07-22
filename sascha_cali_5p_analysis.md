# 5P Analysis: Sascha's Cali Logbook (iOS Vibe)

## 1. Purpose (Warum?)

Bereitstellung einer nativen, hochperformanten iOS-App zur Protokollierung und Steuerung des Calisthenics-Trainings. Fokus liegt auf der evidenzbasierten Steigerung von Skills (Front Lever, Planche) unter Berücksichtigung der ZNS-Ermüdung und strukturellen Balance.

## 2. Product (Was?)

Eine SwiftUI-basierte Mobile-App (iOS 18) mit:

- **Dashboard**: Anzeige von Körpergewicht (92kg), aktuellen PRs (FL: 2s, SP: 1s) und Wochenfokus.
- **Logbuch**: Tabellarische oder listenbasierte Ansicht der Trainingstage (Tag 1: FL, Tag 2: Planche) mit Eingabefeldern für "Ist", Gewicht/Band und RPE.
- **Science-Hub**: Schneller Zugriff auf wissenschaftliche Quellen (Jeffreys, Natera, etc.) zur Motivation und Technik-Check.
- **GTG-Quick-Link**: Schnelles Loggen von "Grease the Groove" Sätzen über den Tag verteilt.

## 3. Problem (Herausforderungen?)

- **Hohe Last**: Sascha wiegt 92kg, was enorme Hebelkräfte bei Skills bedeutet -> Notwendigkeit für präzises Band-Assisted Training.
- **ZNS-Management**: Vermeidung von Übertraining durch strikte Pausenzeiten (180s) und RPE-Überwachung.
- **Daten-Fragmentierung**: Aktuell Daten in CSVs und statischen HTMLs -> Benötigt eine konsolidierte native Lösung.

## 4. Plan (Wie?)

- **Technologie**: SwiftUI 6, Swift Data (optional für Persistenz), native Animationen für Skill-Timer.
- **UI/UX**: Dunkles "Premium" Design (Dark Mode), intuitive Navigation, großer Fokus auf Lesbarkeit während des Trainings.
- **Logik**: Automatische Berechnung von Sub-maximalen Haltezeiten (60-70% von Max) basierend auf dem wöchentlichen Max-Test.

## 5. Progress (Fortschritt?)

- Messung der Skill-Haltedauer in Sekunden.
- Aufzeichnung der Zusatzgewichte bei Dips/Pull-ups (+40kg Baseline).
- Dokumentation der "Quality" und "RPE" zur langfristigen Trendanalyse.
