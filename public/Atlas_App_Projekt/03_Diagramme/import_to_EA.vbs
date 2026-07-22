' ========================================================
' ATLAS Cali Coach V2 - Auto-Import aller XMI in EA
' Nutzt EA-COM-API via Sparx.EA.Repository Automation
' ========================================================

Option Explicit

Dim eapPath, xmiDir, fso, i
Dim repo, project, modelPackage, modelGUID, result
Dim xmiFiles

eapPath = "C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\EA_Projekt\Atlas_v2.qea"
xmiDir  = "C:\Users\lechn\Desktop\Atlas_App_Projekt\03_Diagramme\XMI_v2_AtlasCaliCoach\"

' Reihenfolge wichtig wegen Cross-References (Domain-Klassen vor Sequenz, etc.)
xmiFiles = Array( _
    "01_C4_L1_SystemContext.xml", _
    "02_C4_L2_Container.xml", _
    "13_C4_L3_TabCoach.xml", _
    "14_C4_L3_TabLogbook.xml", _
    "15_C4_L3_TabDatabase.xml", _
    "16_C4_L3_TabOverview.xml", _
    "07_Class_Domain_Model.xml", _
    "10_UseCase_Diagram.xml", _
    "11_HubSpoke_Flowchart.xml", _
    "03_BPMN_Phase1_DataIngestion.xml", _
    "04_BPMN_Phase2_Onboarding.xml", _
    "05_BPMN_Phase3_TrainingExecution.xml", _
    "06_BPMN_Phase4_VisionFeedback.xml", _
    "08_State_Session_Lifecycle.xml", _
    "09_Sequence_VisionFeedbackLoop.xml", _
    "12_Deployment_PWA.xml" _
)

WScript.Echo "=== ATLAS Cali Coach V2 - EA Auto-Import ==="
WScript.Echo "Target: " & eapPath
WScript.Echo ""

' --- Step 1: EA.Repository COM-Object holen (EA 17+ ProgID) ---
On Error Resume Next
Set repo = CreateObject("EA.Repository")
If Err.Number <> 0 Then
    Err.Clear
    ' Fallback fuer aeltere EA-Versionen
    Set repo = CreateObject("Sparx.EA.Repository")
    If Err.Number <> 0 Then
        WScript.Echo "FEHLER: Weder EA.Repository noch Sparx.EA.Repository verfuegbar."
        WScript.Echo "       Pruefe ob EA installiert ist."
        WScript.Quit 1
    End If
End If
On Error Goto 0
WScript.Echo "[OK] EA Repository COM-Object geholt"

' --- Step 2: Output-Ordner pruefen/anlegen ---
Set fso = CreateObject("Scripting.FileSystemObject")
Dim eapDir
eapDir = fso.GetParentFolderName(eapPath)
If Not fso.FolderExists(eapDir) Then
    fso.CreateFolder eapDir
    WScript.Echo "[OK] Verzeichnis erstellt: " & eapDir
End If

' --- Step 3: .qea-Datei erstellen (falls noch nicht existiert) ---
' EA 17 Repository.CreateModel(CreateModelType, FilePath, DatabaseType):
'   CreateModelType: 0=cmEAPFromBase, 1=cmEAPFromSparxBase
'   DatabaseType: 0=EAP(Access), 1=QEA(SQLite), 2=FEAP(Firebird)
If Not fso.FileExists(eapPath) Then
    WScript.Echo "[..] Erstelle neue .qea-Datei (SQLite-basiert, kein MS-Access-Dialog)..."
    On Error Resume Next
    ' WICHTIG: 3. Parameter = 1 fuer QEA, NICHT 0
    result = repo.CreateModel(0, eapPath, 1)
    If Err.Number <> 0 Then
        WScript.Echo "[FEHLER] CreateModel Exception: " & Err.Description
        WScript.Quit 2
    End If
    On Error Goto 0
    If Not fso.FileExists(eapPath) Then
        WScript.Echo "[FEHLER] CreateModel beendet aber Datei existiert nicht"
        WScript.Quit 2
    End If
    WScript.Echo "[OK] .qea erstellt: " & eapPath
Else
    WScript.Echo "[INFO] .qea existiert schon - oeffne sie"
End If

' --- Step 4: Datei oeffnen ---
On Error Resume Next
result = repo.OpenFile(eapPath)
If Err.Number <> 0 Then
    WScript.Echo "[FEHLER] OpenFile Exception: " & Err.Description
    WScript.Quit 3
End If
On Error Goto 0
' OpenFile gibt nicht immer Bool zurueck - pruefen ob Models verfuegbar
If repo.Models.Count = 0 Then
    WScript.Echo "[FEHLER] OpenFile - keine Models gefunden"
    WScript.Quit 3
End If
WScript.Echo "[OK] .qea geoeffnet (Models.Count=" & repo.Models.Count & ")"

' --- Step 5: Root-Package finden ---
Set modelPackage = repo.Models.GetAt(0)
If modelPackage Is Nothing Then
    WScript.Echo "[FEHLER] Kein Root-Model gefunden"
    WScript.Quit 4
End If
modelGUID = modelPackage.PackageGUID
WScript.Echo "[OK] Root-Model GUID: " & modelGUID
WScript.Echo ""

' --- Step 6: Project-Interface holen ---
Set project = repo.GetProjectInterface()
If project Is Nothing Then
    WScript.Echo "[FEHLER] GetProjectInterface fehlgeschlagen"
    WScript.Quit 5
End If

' --- Step 7: Alle XMI importieren ---
WScript.Echo "=== Importiere 16 XMI-Dateien ==="
Dim successCount, failCount
successCount = 0
failCount = 0

For i = 0 To UBound(xmiFiles)
    Dim xmiFile, fileName
    fileName = xmiFiles(i)
    xmiFile = xmiDir & fileName

    If Not fso.FileExists(xmiFile) Then
        WScript.Echo "[FEHLT] " & fileName
        failCount = failCount + 1
    Else
        WScript.Echo "[..] " & (i+1) & "/16 " & fileName
        ' ImportPackageXMI(PackageGUID, Filename, ImportDiagrams=1, StripGUID=0)
        On Error Resume Next
        result = project.ImportPackageXMI(modelGUID, xmiFile, 1, 0)
        If Err.Number <> 0 Then
            WScript.Echo "       FEHLER: " & Err.Description
            failCount = failCount + 1
            Err.Clear
        Else
            WScript.Echo "       OK"
            successCount = successCount + 1
        End If
        On Error Goto 0
    End If
Next

WScript.Echo ""
WScript.Echo "=== Zusammenfassung ==="
WScript.Echo "Erfolgreich: " & successCount & "/16"
WScript.Echo "Fehlgeschlagen: " & failCount & "/16"

' --- Step 8: Speichern + Schliessen ---
repo.SaveAllDiagrams
WScript.Echo "[OK] Diagramme gespeichert"
repo.CloseFile
WScript.Echo "[OK] Datei geschlossen"
repo.Exit
WScript.Echo "[OK] Repository beendet"
WScript.Echo ""
WScript.Echo "FERTIG. In EA: File -> Open -> " & eapPath
