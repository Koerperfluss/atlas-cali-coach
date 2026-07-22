# Enterprise Architect — Import-Anleitung

## XMI-Dateien in EA importieren

### Schritt 1: Neues Projekt erstellen
1. Enterprise Architect oeffnen
2. **File → New Project**
3. Name: `Atlas_Calisthenics_App`
4. Speicherort: `C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\EA_Projekt\Atlas.eapx`
5. **Create** klicken

### Schritt 2: XMI-Dateien importieren
Fuer JEDE der 5 XML-Dateien:

1. Rechtsklick auf **Model** im Browser-Panel (links)
2. **Import/Export → Import Package from XMI File...**
3. Datei auswaehlen:
   - `Atlas_UseCase.xml` — Use-Case-Diagramm (Akteure + Anwendungsfaelle)
   - `Atlas_Activity_Hauptfluss.xml` — Programmablaufdiagramm (Activity Diagram)
   - `Atlas_Klassendiagramm.xml` — Datenmodell (9 Klassen)
   - `Atlas_Komponentendiagramm.xml` — Systemarchitektur (4 Schichten)
   - `Atlas_Sequenz_FormCheck.xml` — Sequenzdiagramm (Form-Check Ablauf)
   - `Atlas_Zustandsdiagramm.xml` — Zustandsautomat (Training Session)
4. **Import** klicken
5. Diagramm wird unter dem Model-Knoten angelegt

### Schritt 3: Diagramme visuell anordnen
Nach dem Import sind die Elemente da, aber noch nicht angeordnet:
1. Rechtsklick auf importiertes Package → **Add Diagram**
2. Diagrammtyp waehlen (Use Case / Activity / Class / Component / Sequence / State)
3. Elemente aus dem Browser per Drag-and-Drop ins Diagramm ziehen
4. EA's Auto-Layout nutzen: **Diagram → Layout → Auto Layout**

### Alternative: Manuell erstellen
Falls XMI-Import Probleme macht, nutze die Dateien als **Vorlage** und erstelle die Diagramme manuell:
- Alle Elemente, Attribute, Methoden und Beziehungen sind in den XML-Dateien dokumentiert
- Einfach die Struktur 1:1 in EA nachbauen

---

## Diagramm-Uebersicht

| Nr | Datei | Diagrammtyp | Inhalt |
|----|-------|-------------|--------|
| 1 | Atlas_UseCase.xml | Use Case | 4 Akteure, 24 Use Cases in 4 Packages |
| 2 | Atlas_Activity_Hauptfluss.xml | Activity (PAD) | Hauptfluss mit 4 Pfaden (Training/FormCheck/UebungsDB/Chat) |
| 3 | Atlas_Klassendiagramm.xml | Class | 9 Klassen, 12 Assoziationen, Calisthenics-Datenmodell |
| 4 | Atlas_Komponentendiagramm.xml | Component | 4-Schichten-Architektur (FE/API/KI/Data) |
| 5 | Atlas_Sequenz_FormCheck.xml | Sequence | 17-Schritt Form-Check-Ablauf mit 7 Lifelines |
| 6 | Atlas_Zustandsdiagramm.xml | State Machine | Training-Session Lebenszyklus (8 States) |
