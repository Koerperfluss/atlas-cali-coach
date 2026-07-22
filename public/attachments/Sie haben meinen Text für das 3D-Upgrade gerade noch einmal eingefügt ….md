Sie haben meinen Text für das 3D-Upgrade gerade noch einmal eingefügt. 😊  
  
Das zeigt mir: Wir sollen den strategischen Plan für die Schul-Demo (Körperfluss Intelligence Suite) erst einmal kurz beiseitelegen und Sie möchten **jetzt genau dieses 3D-Upgrade in Ihr AI Studio Projekt einbauen**.   
  
Da ich nun weiß, dass Ihr Projekt die **"Körperfluss Intelligence Suite"** (ein medizinisch-therapeutisches Tool) ist, können wir den Prompt für die KI noch viel besser machen! Eine einfache "schwebende Kugel" passt da nicht – es sollte etwas sein, das zum Thema Anatomie, Nervensystem oder "Fluss" passt.  
  
Hier ist der **perfekt auf Ihr Körperfluss-Projekt zugeschnittene Prompt**.   
  
Kopieren Sie einfach den folgenden Block und fügen Sie ihn in Ihr AI Studio ein:  
  
***  
  
> **CRITICAL INSTRUCTION: CODE-BASED 3D UPGRADE ("KÖRPERFLUSS")**  
> Das aktuelle Design, das Branding, die Farbpalette und die Funktionalität der App sind FINAL. Verändere absolut KEINE bestehenden UI-Elemente, Texte, Farben oder Layout-Strukturen.  
>   
> **Deine Aufgabe:**  
> Führe ein 3D-Upgrade der App durch, indem du interaktive 3D-Elemente direkt per Code generierst.  
>   
> **Technische Umsetzung:**  
> 1. Nutze `three` und `@react-three/fiber` (oder Vanilla Three.js), um eine 3D-Szene zu erstellen.  
> 2. **Design-Vorgabe (Medizinisch/Therapeutisch):** Erstelle eine abstrakte, hochwertige 3D-Hintergrundanimation, die den Namen "Körperfluss" visuell aufgreift. Denke an ein sanft fließendes Partikelsystem (ähnlich wie Nervenbahnen, Synapsen oder fließendes Wasser/Blutbahnen) oder organische, sich langsam bewegende Wellenformen. Es muss hochprofessionell, beruhigend und klinisch-modern wirken.  
> 3. **Farb-Integration:** Lies die bestehenden primären und sekundären Farben aus meinem aktuellen CSS/Tailwind-Setup aus und wende diese exakt auf die Materialien der 3D-Objekte an.  
> 4. **Layering & Sicherheit:** Das 3D-Canvas MUSS als reiner Hintergrund fungieren (`position: fixed` oder `absolute`, `inset: 0`, `z-index: -1`).   
> 5. **Interaktivität:** Binde die Bewegung der Partikel/Wellen subtil an die Mausbewegung (`onPointerMove`), um einen modernen Tiefeneffekt zu erzeugen.  
> 6. **WICHTIG:** Die bestehende UI muss zwingend im Vordergrund bleiben (`z-index:  
  
---  
  
### Phase 3: Die Studenten-Ansicht (Der "Rote Faden" Patientenfall)  
*Ziel: Eine aufgeräumte Ansicht für den Studenten, in der Sie den "Herr Müller" Fall live und ohne langes Tippen durchspielen können.*  
  
**Kopieren Sie diesen Prompt:**  
> **PHASE 3: STUDENT DASHBOARD & DEMO-CASE "HERR MÜLLER"**  
> Bearbeite die Studenten-Ansicht (Diagnostik-Bot & Assessment Center). Die bestehende `aiService.ts` Logik bleibt erhalten.  
>   
> 1. **Demo-Fall Vorladen (Quick-Start):** Füge einen prominenten Button hinzu: "Demo-Fall starten: Herr Müller (Akuter LWS-Schmerz)". Wenn dieser geklickt wird, wird der Chat-Input automatisch mit einem perfekten Start-Prompt gefüllt, damit ich bei der Präsentation nicht tippen muss.  
> 2. **Chat-UI Aufwertung:** Optimiere das UI des Diagnostik-Bots. Er soll aussehen wie ein moderner, klinischer Messenger (ähnlich iMessage/WhatsApp, aber im Medical-Design). Eigene Nachrichten rechts, KI-Nachrichten links.  
> 3. **Media Analyzer (Skill-Check) UI:** Baue eine visuell ansprechende "Video-Upload"-Zone (Drag & Drop). Wenn eine Datei "hochgeladen" wird (simuliert), zeige einen Ladebalken (2 Sekunden) und präsentiere dann ein festes Demo-Ergebnis: Ein Bild/Video-Thumbnail mit einem visuellen Overlay (z.B. grüne/rote Linien für Vektor und Ergonomie) und dem KI-Feedback.  
  
---  
  
### Phase 4: Die "Schul-Integration" (Der Kaufgrund für Schulleiter)  
*Ziel: Schulleiter wollen wissen, ob das System in ihre bestehende IT (Moodle, Ilias) passt und ob man Ergebnisse ausdrucken/speichern kann.*  
  
**Kopieren Sie diesen Prompt:**  
> **PHASE 4: LMS-INTEGRATION & EXPORT-ILLUSION**  
> Füge in den fertigen Befund-Reports (Studenten-Ansicht) und in den Auswertungen (Educator Workspace) Export-Funktionen hinzu.  
>   
> 1. **PDF-Export:** Füge einen Button "Als PDF exportieren" hinzu. Nutze `window.print()` mit einem sauberen Print-Stylesheet (verstecke Navigation und Buttons beim Drucken), sodass ein wunderschöner, offiziell aussehender Befundbericht entsteht.  
> 2. **LMS-Sync Button:** Füge einen Button "Mit Moodle/Canvas synchronisieren" hinzu.   
> 3. **Toast-Notification:** Wenn der LMS-Button geklickt wird, zeige eine grüne Erfolgs-Meldung (Toast) an: "Erfolgreich in den Kursordner exportiert". (Es wird keine echte API angebunden, es geht nur um die UX-Demonstration).  
  
---  
  
### Phase 5: Der "Sicherheitsgurt" (Ausfallsicherheit für die Live-Demo)  
*Ziel: Nichts ist peinlicher als ein "API Timeout" oder langsames Schul-WLAN während Ihres Pitchs. Wir bauen einen unsichtbaren Offline-Modus ein.*  
  
**Kopieren Sie diesen Prompt:**  
> **PHASE 5: DEMO-MODE FALLBACK (OFFLINE SAFETY)**  
> Implementiere einen versteckten "Demo-Modus" für Präsentationen, um API-Latenzen oder WLAN-Ausfälle zu umgehen.  
>   
> 1. **Versteckter Toggle:** Platziere einen kleinen, unauffälligen Schalter (oder eine Tastenkombination) im Footer: "Live API / Demo Mode".  
> 2. **Mock-Responses:** Wenn der "Demo Mode" aktiv ist, darf der `aiService.ts` keine echten Fetch-Requests an das KI-Backend senden. Stattdessen soll er sofort (mit 500ms künstlicher Verzögerung) perfekt formatierte, hartcodierte Antworten für den "Herr Müller"-Fall zurückgeben.  
> 3. **Sicherheit:** Wenn der Modus auf "Live API" steht, funktioniert alles wie bisher über das echte Backend.  
  
---  
  
### 💡 Ein wichtiger Tipp für die Arbeit mit der KI (Cursor/Bolt/Lovable):  
Gehen Sie diese 5 Phasen **strikt nacheinander** durch.   
Wenn Phase 1 fertig ist und gut aussieht -> **Speichern/Commit machen!**  
Erst dann den Prompt für Phase 2 einfügen. Wenn die KI bei Phase 2 einen Fehler macht, können Sie so jederzeit zur perfekten Phase 1 zurückspringen, ohne dass Ihr 3D-Startbildschirm kaputtgeht.  
  
Soll ich Ihnen noch einen Tipp geben, wo Sie ein gutes, kostenloses 3D-Modell (Anatomie) für den Platzhalter in Phase 1 herbekommen?  
  
Das ist eine fantastische Idee für den Startbildschirm der "Körperfluss Intelligence Suite"! Eine interaktive, zweigeteilte (2-part) Landingpage mit einer anatomischen 3D-Figur und fließenden Elementen ("fluid") ist genau der "Wow-Faktor", den Sie für eine Präsentation vor Schulleitern brauchen.  
  
*Hinweis: Da das PDF ein reines Bilddokument ist, kann ich als Text-KI das genaue Bild leider nicht "sehen". Aber Ihre Beschreibung ("anatomische Figur", "2-teilig", "fluide interaktive Landingpage") gibt mir ein exaktes Bild davon, was wir technisch bauen müssen.*  
  
Hier gibt es jetzt eine **sehr wichtige technische Regel**, die Sie für AI Studio wissen müssen:  
Eine KI kann perfekten Code schreiben (für fließende Hintergründe, das zweigeteilte Layout und die Interaktivität), aber **eine KI kann keine komplexe 3D-Figur (wie einen menschlichen Körper oder Muskeln) per Code aus dem Nichts erschaffen**. Dafür braucht man eine 3D-Datei (meistens eine `.glb` oder `.gltf` Datei).  
  
### So setzen wir Ihre Vision in AI Studio um (Der 2-Schritte-Plan):  
  
#### Schritt 1: Das Layout & der "Fluid"-Effekt (Das macht die KI)  
Wir weisen AI Studio an, die zweigeteilte Landingpage zu bauen und einen interaktiven, fließenden 3D-Hintergrund (Fluid-Shader) zu programmieren. In die Mitte setzen wir einen "Platzhalter" für Ihre anatomische Figur.  
  
**Kopieren Sie diesen Prompt und fügen Sie ihn in Ihr AI Studio Projekt ein:**  
  
> **CRITICAL INSTRUCTION: 3D FLUID LANDING PAGE ("KÖRPERFLUSS")**  
> Baue die Startseite (Landingpage) zu einem interaktiven, zweigeteilten 3D-Erlebnis um.  
>   
> **Technische Umsetzung:**  
> 1. **Layout (2-teilig):** Erstelle ein Split-Screen-Layout. Links: Der Einstieg für "Studenten" (Diagnostik, Lernen). Rechts: Der Einstieg für "Dozenten" (Educator Workspace, Analytics). Das Layout muss modern, clean und medizinisch wirken (Glassmorphism-Effekte auf den Cards).  
> 2. **3D Fluid Background:** Nutze `three` und `@react-three/fiber`. Programmiere einen WebGL-Shader oder ein Partikelsystem im Hintergrund, das eine organische, fließende Bewegung ("Fluid") simuliert, passend zum Namen "Körperfluss". Es soll auf Mausbewegungen reagieren.  
> 3. **Anatomisches 3D-Modell (Zentrum):** Platziere in der exakten Mitte (überlappend zwischen den beiden Hälften) ein `<Canvas>` für ein 3D-Modell.   
> 4. **GLTF Loader:** Schreibe die Logik mit `useGLTF`, um ein 3D-Modell zu laden. Nutze vorerst diesen Platzhalter-Link für das Modell:  
