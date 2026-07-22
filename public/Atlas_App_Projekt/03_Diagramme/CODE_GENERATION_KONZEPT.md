# Atlas — Code-Generierung aus EA

**Version**: 1.0 | **Datum**: 2026-05-13

Anleitung wie aus den importierten Atlas-Klassen automatisch Code (Python für Backend, TypeScript für Frontend) generiert wird.

---

## 1. Was generiert wird

| Element | Ziel-Output | Sprache | Speicherort |
|---|---|---|---|
| `User`, `TrainingsPlan`, `TrainingsTag`, `Uebung`, `SetVorlage`, `TrainingsSession`, `LogEintrag`, `FormAnalyse`, `WissensEintrag` | SQLAlchemy ORM-Modelle + Pydantic-Schemas | **Python 3.12** | `09_Backend/atlas/models/` und `09_Backend/atlas/schemas/` |
| `AtlasKI` | Service-Klasse (Skeleton) | **Python 3.12** | `09_Backend/atlas/services/` |
| Use Cases (UC_*) | Controller-Skeletons als FastAPI-Router | **Python 3.12** | `09_Backend/atlas/api/` |
| Frontend-Datenklassen (gleiches Klassendiagramm) | TypeScript Interfaces | **TypeScript 5** | `10_Frontend/src/types/` |

---

## 2. Workflow Schritt für Schritt

### 2.1 Atlas-Projekt in EA anlegen

1. **EA starten** (gerade von mir geöffnet)
2. `File → New Project` → Pfad: `C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\EA_Projekt\Atlas.eapx`
3. Im "Model Wizard" auswählen: `Software Engineering` Template
4. `Create` klicken

### 2.2 XMI-Modelle importieren

1. Im Browser-Panel (links): rechtsklick auf `Atlas` Modell-Wurzel
2. `Import/Export → Import Package from XMI`
3. **Zuerst Klassen** importieren: `C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\XMI\Atlas_Klassendiagramm.xml`
4. Optionen: `Import Diagrams: ON`, `Strip GUIDs: OFF` (damit IDs stabil bleiben)
5. `Import` klicken
6. Wiederhole für alle 6 XMI-Files

### 2.3 Code-Generierungs-Sprache setzen

**Per Package** (empfohlen):

1. Rechtsklick auf Package `Atlas Datenmodell` → `Properties`
2. Tab `Settings` → `Language`: **Python** (für Backend) ODER **TypeScript** (für Frontend)
3. `OK`

**Alternativ pro Klasse** (z.B. unterschiedliche Sprachen für verschiedene Klassen):

1. Rechtsklick auf Klasse `User` → `Properties` → `Language: Python`

### 2.4 Code-Templates anpassen

EA verwendet **Code-Generation-Templates** (CGT) — du kannst sie für Atlas-spezifische Ausgabe anpassen.

`Tools → Code Generation Templates → Edit Code Generation Templates`

**Beispiel: Python-Class-Template ergänzen für SQLAlchemy**:

```cgt
%PI=""%
%ClassNotes%
%TRANSLATE_RESERVED_WORD(className)%
class %className%(Base):
    __tablename__ = '%TO_LOWER(className)%'
%PI="\n"%
%list="Attribute" @separator="\n" @indent="    "%
```

Original-Template generiert reine Python-Klasse. Atlas-Template generiert SQLAlchemy-Tabelle. Anpassung optional — Standard-Template reicht für ersten Schuss.

### 2.5 Code-Generierung ausführen

#### Option A: Einzelne Klasse

1. Rechtsklick auf Klasse `User` → `Code Engineering → Generate Source Code` (oder `F11`)
2. **Output File**: `C:\Users\lechn\Desktop\Atlas_App_Projekt\09_Backend\atlas\models\user.py`
3. `Generate` klicken

#### Option B: Package (alle 10 Klassen auf einmal)

1. Rechtsklick auf Package `Atlas Datenmodell` → `Code Engineering → Generate Source Code from Package`
2. **Root Directory**: `C:\Users\lechn\Desktop\Atlas_App_Projekt\09_Backend\atlas\models\`
3. Häkchen bei: `Include Child Packages`, `Auto Generate Files`
4. `Generate` klicken
5. EA erstellt eine `.py`-Datei je Klasse mit allen Attributen + Methoden-Stubs

### 2.6 Generierter Code: Erwartetes Beispiel

`09_Backend/atlas/models/user.py` (Python-Default-Template):

```python
from typing import List

class User:
    """Atlas User-Klasse."""

    # Attribute
    id: str          # UUID
    email: str
    name: str
    rolle: str       # Enum(Athlet,Trainer)
    profilbild_url: str
    created_at: str  # DateTime
    trainings_streak: int

    def login(self):
        """User login."""
        pass

    def getTrainingsHistory(self):
        """Return trainings history."""
        pass

    def updateProfil(self):
        """Update profile."""
        pass
```

Du erweiterst die Stubs dann manuell mit echter Logik. Wichtig: **EA-Synchronisation** ist bidirektional — wenn du den Code änderst und in EA reimportierst (`Code → Synchronize Model with Code`), bleiben die Klassen-Struktur synchron.

---

## 3. Code-Generation-Best-Practices für Atlas

### 3.1 Sprache pro Layer

| Modell-Package | Sprache | Wieso |
|---|---|---|
| `Atlas Datenmodell` (Klassendiagramm) | **Python** | Backend nutzt sie als SQLAlchemy-Modelle |
| `Atlas Datenmodell` (Klon, parallel) | **TypeScript** | Frontend braucht die gleichen Typen als Interfaces |
| `Atlas Komponenten` (FE-Package) | **TypeScript** | React-Native-Components |
| `Atlas Komponenten` (API-Package) | **Python** | FastAPI-Router |
| `Atlas KI` | **Python** | KI-Services laufen im Backend |

**Trick**: Statt zwei Modelle zu pflegen, Klassen mit Stereotypen markieren (`<<entity>>`, `<<interface>>`) und Templates ableiten lassen.

### 3.2 Stereotypen für saubere Generierung

Beim Importieren kannst du die Klassen mit Stereotypen anreichern:

| Stereotyp | Bedeutung | Generation-Hinweis |
|---|---|---|
| `<<entity>>` | DB-Tabelle (SQLAlchemy ORM) | Template fügt `Base`, `__tablename__`, `Column(...)` hinzu |
| `<<dto>>` | Data-Transfer-Object (Pydantic) | Template generiert `BaseModel` mit Field-Validators |
| `<<service>>` | Business-Logic-Service | Template fügt Dependency-Injection-Decorators ein |
| `<<repository>>` | DB-Zugriffs-Layer | Template generiert CRUD-Methoden (find_by_id, list_all, save) |

### 3.3 Reverse-Engineering (Code → EA)

Nach manuellem Coding kannst du den Code zurück in EA reflecten:

1. `Tools → Code Engineering → Import Source Directory`
2. Verzeichnis: `09_Backend/atlas/models/`
3. Sprache: Python
4. `Import` → EA aktualisiert das Klassendiagramm aus dem Code

### 3.4 Round-Trip Engineering (empfohlen für Atlas)

EA unterstützt **Round-Trip**: Klassen-Modell ↔ Code synchron halten.

- **Forward**: EA → Code-Stub generieren → Code ausbauen
- **Reverse**: Code-Änderungen (z.B. neue Methode) zurück ins Modell synchronisieren
- **Synchronize**: Konflikte zeigt EA mit Diff-View

Aktivieren: `Tools → Options → Source Code Engineering → Synchronize Model on Code Edit`

---

## 4. Atlas-spezifische Generierungs-Pipeline (Vorschlag)

```
[EA Klassendiagramm]
        │
        ├─► Forward-Generate (F11)
        │       │
        │       ▼
        │   [09_Backend/atlas/models/*.py]  ──► SQLAlchemy ORM
        │       │
        │       └─► Erweiterung: Beziehungen via relationship()
        │
        ├─► Forward-Generate (TS-Template)
        │       │
        │       ▼
        │   [10_Frontend/src/types/*.ts]  ──► Interface-Typen
        │       │
        │       └─► Erweiterung: API-Response-Schemas
        │
        └─► Reverse-Engineer (nach manuellen Edits)
                │
                ▼
            [Klassendiagramm aktualisiert]
            (neue Methoden / Attribute aus Code übernommen)
```

---

## 5. Häufige Stolperfallen

| Problem | Lösung |
|---|---|
| `Generate Source Code` ist ausgegraut | Sprache pro Klasse/Package setzen (`Properties → Language`) |
| Generation läuft ohne Output | Output-Pfad muss existieren (Verzeichnis manuell anlegen) |
| Multiplizität wird nicht zu `List[]` | Custom-Template anpassen oder `Cardinality` auf `*` setzen |
| Beziehungen erscheinen nicht als `relationship(...)` | Standard-Template kennt SQLAlchemy nicht — Custom-Template nötig |
| TypeScript-Generation nicht verfügbar | EA muss TS-Support haben (EA Corporate Ed.) — sonst Alternative: nutze externe Tools wie `eaxmi-to-ts` |

---

## 6. Wenn EA-Templates nicht reichen — Alternative: XMI → Code via Script

Du kannst die XMI-Dateien auch programmatisch zu Code transformieren:

**Python-Beispiel** (`xmi_to_sqlalchemy.py`):

```python
import xml.etree.ElementTree as ET

tree = ET.parse('Atlas_Klassendiagramm.xml')
ns = {'xmi': 'http://schema.omg.org/spec/XMI/2.1',
      'uml': 'http://schema.omg.org/spec/UML/2.1'}

for cls in tree.iterfind('.//packagedElement[@xmi:type="uml:Class"]', ns):
    name = cls.get('name')
    print(f"class {name}(Base):")
    print(f"    __tablename__ = '{name.lower()}'")
    for attr in cls.findall('ownedAttribute', ns):
        print(f"    {attr.get('name')} = Column(...)")
    print()
```

So bist du nicht abhängig von EA-Templates und kannst beliebige Custom-Logik einbauen (z.B. SQLAlchemy-Beziehungen automatisch aus Assoziationen ableiten).

---

## 7. Nächste Schritte

1. **EA jetzt nutzen** (gerade geöffnet) → New Project → XMI importieren
2. **Sprache setzen** auf der Package-Ebene
3. **`F11`** auf eine Klasse → erstes Code-Skeleton generieren
4. **Iterieren**: Skeleton ausbauen, ggf. zurück-synchen

Bei Fragen zu spezifischen Templates oder wenn ein Code-Generation-Lauf seltsame Outputs liefert, sag Bescheid — ich kann CGT-Templates direkt für Atlas-Use-Cases anpassen.
