import React, { useState, useRef } from "react";
import { useAppState } from "../context/useAppState";
import type { VisionAnalysis } from "../context/AppTypes";
import { 
  Scan, 
  UploadCloud, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Trash2,
  Maximize2,
  Target,
  BrainCircuit,
  Zap,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const VISION_PROMPT = `DU BIST ATLAS — CALISTHENICS & STREET WORKOUT TECHNIKCOACH (V9.1 SYNC).
SPEZIALISIERT AUF: HEAVY-WEIGHT CALISTHENICS (92KG+ BASELINE).

## ANALYSE-MODUS: POST-SET REVIEW
Analysiere die Technik erst NACH Abschluss des Satzes. Fokus auf maximale Kraftentfaltung und Gelenkschutz.

## PWA / iOS OPTIMIZED OUTPUT (STRUKTURIERT & PRÄZISE):
- Die Analyse muss tiefgehend und hochgradig technisch sein (Gelenk-Level, Kinetische Kette, 92kg Belastung).
- ABER: Keine Fließtexte! Nutze ausschließlich Stichpunkte und extrem präzise "Action-Cues".
- Trenne Beobachtung (Observation), Idealzustand (Ideal) und Lösung (Correction) strikt voneinander.

## SPEZIFISCHES ANFORDERUNGSPROFIL (92KG ATHLET):
Bei 92kg Körpergewicht ist die strukturelle Integrität (Sehnen/Gelenke) der limitierende Faktor. Lösungsansätze müssen diesen Schutzfaktor zwingend beinhalten.

## JSON-OUTPUT (DEUTSCH):
{
  "skillIdentified": "string (Progression, z.B. 'Tucked Planche')",
  "overallAssessment": "string (BLUF: 2-3 Bullet-Points zur Hauptproblematik)",
  "formIntegritiyScore": "number (1-10)",
  "chainCheckpoints": [
    {
      "joint": "string (z.B. 'Schulter/Scapula')",
      "status": "ok|warning|fail",
      "observation": "string (Präzise Beschreibung des Ist-Zustands)",
      "ideal": "string (Biomechanischer Soll-Zustand)",
      "correction": "string (Konkrete, technische Lösung / Cue)"
    }
  ],
  "weakLinks": ["string (technische Schwachstelle)"],
  "compensationPatterns": ["string (beobachtetes Ausweichmuster)"],
  "prioritizedCorrections": [
    {
      "priority": 1,
      "correction": "string (Das zu lösende Hauptproblem)",
      "drill": "string (Spezifische Übung / Ansatz zur Lösung)",
      "rationale": "string (Warum ist das bei 92kg kritisch? Begründung)"
    }
  ],
  "progressionRecommendation": "string (Fazit für den nächsten Satz/Schritt)"
}
NUR VALIDES JSON. ANTWORTE AUF DEUTSCH.
`;

const analysisPhases = [
  "Skill wird identifiziert...",
  "Kinetische Kette wird gescannt...",
  "Weak Links werden erkannt...",
  "Kompensationsmuster analysiert...",
  "Korrekturen werden priorisiert...",
];

const statusColors: Record<string, { bg: string; text: string; icon: any }> = {
  ok: { bg: "bg-accent/10", text: "text-accent", icon: CheckCircle2 },
  warning: { bg: "bg-primary/10", text: "text-primary", icon: AlertCircle },
  fail: { bg: "bg-red-500/10", text: "text-red-500", icon: AlertCircle },
};

export function AnalyseTab() {
  const { apiKey, setLastAnalysis, lastAnalysis, addChatMessage, setActiveTab, profile } = useAppState();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [analysis, setAnalysis] = useState<VisionAnalysis | null>(lastAnalysis);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // New features for "Analyse anderer"
  const [isExternal, setIsExternal] = useState(false);
  const [outputMode, setOutputMode] = useState<"detailed" | "simple">("detailed");
  const [extData, setExtData] = useState({
    exercise: "",
    level: "intermediate",
    weight: "",
    height: ""
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); setAnalysis(null); setError(""); }
  };

  const runAnalysis = async () => {
    if (!file) return;
    setIsProcessing(true); setError(""); setAnalysis(null);
    let phase = 0;
    const phaseInterval = setInterval(() => { phase = (phase + 1) % analysisPhases.length; setCurrentPhase(phase); }, 2000);

    try {
      const targetWeight = isExternal ? extData.weight : profile.bodyweight_kg;
      const targetHeight = isExternal ? extData.height : "186"; // Default profile height if not in state
      const targetExercise = isExternal ? extData.exercise : "Detect automatically";

      const dynamicPrompt = `
        ${VISION_PROMPT}
        
        ## AKTUELLER KONTEXT:
        - ANALYSE FÜR: ${isExternal ? "EXTERNE PERSON" : "MICH SELBST"}
        - GEWICHT: ${targetWeight} kg
        - GRÖSSE: ${targetHeight} cm
        - ANGEGEBENE ÜBUNG: ${targetExercise}
        - ERFAHRUNGS-LEVEL: ${isExternal ? extData.level : profile.experience}
        
        ## AUSGABE-MODUS: ${outputMode.toUpperCase()}
        ${outputMode === 'simple' 
          ? "ERKLÄRE DEN FEHLER SO EINFACH, DASS ES JEDER VERSTEHT. VERWENDE KEINE KOMPLIZIERTEN FACHBEGRIFFE. SAG DIREKT, WAS FALSCH IST UND WIE MAN ES ÄNDERT."
          : "GIB EINE TIEFGEHENDE TECHNISCHE ANALYSE AUF PRO-LEVEL."}
      `;

      // 1. Atlas Vision API Phase (Frame Extraction for Videos -> Base64)
      let base64 = "";
      if (file.type.startsWith("video")) {
         base64 = await new Promise<string>((resolve, reject) => {
            const video = document.createElement("video");
            video.src = URL.createObjectURL(file);
            video.muted = true;
            video.playsInline = true;
            video.onloadeddata = () => {
               video.currentTime = Math.min(2, video.duration / 2); // Get a frame at 2s or middle
            };
            video.onseeked = () => {
               const canvas = document.createElement("canvas");
               canvas.width = video.videoWidth;
               canvas.height = video.videoHeight;
               const ctx = canvas.getContext("2d");
               ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
               const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
               resolve(dataUrl.split(",")[1]);
               URL.revokeObjectURL(video.src);
            };
            video.onerror = () => reject(new Error("Video Frame Extraction failed."));
         });
      } else {
         base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
            reader.readAsDataURL(file);
         });
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [
              { inline_data: { data: base64, mime_type: "image/jpeg" } },
              { text: dynamicPrompt },
            ]}],
          }),
        }
      );

      if (!res.ok) { const d = await res.json(); throw new Error(d.error?.message || "API Fehler"); }
      const data = await res.json();
      let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed: VisionAnalysis = JSON.parse(text);
      setAnalysis(parsed);
      setLastAnalysis(parsed);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Analyse fehlgeschlagen";
      setError(errorMessage);
    } finally {
      clearInterval(phaseInterval); setIsProcessing(false);
    }
  };

  const sendToCoach = () => {
    if (!analysis) return;
    const summary = `## Analyse-Ergebnis: ${analysis.skillIdentified}\n\n**Bewertung:** ${analysis.overallAssessment}\n\n**Weak Links:** ${analysis.weakLinks.join(", ")}\n\n**Kompensationen:** ${analysis.compensationPatterns.join(", ")}\n\n**Top-Korrekturen:**\n${analysis.prioritizedCorrections.map((c) => `${c.priority}. ${c.correction} → Drill: ${c.drill}`).join("\n")}\n\n**Progression:** ${analysis.progressionRecommendation}`;
    addChatMessage({ 
      id: Date.now().toString(),
      role: "user", 
      text: `Hier ist meine letzte Technik-Analyse:\n\n${summary}\n\nWas denkst du? Worauf soll ich mich als erstes fokussieren?`, 
      timestamp: Date.now() 
    });
    setActiveTab(2);
  };

  return (
    <div className="px-4 pt-6 pb-20 max-w-md mx-auto min-h-screen bg-background">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-1">
          <Scan size={14} className="text-primary" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80">Biometric Feed</span>
        </div>
        <h1 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none">ATLAS Vision <span className="text-primary">v2</span></h1>
        <div className="flex items-center gap-2 mt-2">
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">System Calibrated @ 92kg</p>
          <div className="ml-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 text-[9px] font-black uppercase tracking-wider">
            POST-SET REVIEW
          </div>
        </div>
      </motion.div>

      {/* Analysis Mode Switcher */}
      <div className="flex gap-2 mb-6">
        <button 
          onClick={() => setIsExternal(false)}
          className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all border ${!isExternal ? 'bg-primary text-black border-primary' : 'bg-surface text-neutral-500 border-white/5'}`}
        >
          Eigene Technik
        </button>
        <button 
          onClick={() => setIsExternal(true)}
          className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all border ${isExternal ? 'bg-primary text-black border-primary' : 'bg-surface text-neutral-500 border-white/5'}`}
        >
          Analyse Anderer
        </button>
      </div>

      <AnimatePresence>
        {isExternal && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden space-y-4 mb-6"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest ml-2">Gewicht (kg)</label>
                <input 
                  type="number" 
                  placeholder="z.B. 75"
                  value={extData.weight}
                  onChange={(e) => setExtData({ ...extData, weight: e.target.value })}
                  className="w-full bg-surface border border-white/5 rounded-2xl px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest ml-2">Größe (cm)</label>
                <input 
                  type="number" 
                  placeholder="z.B. 175"
                  value={extData.height}
                  onChange={(e) => setExtData({ ...extData, height: e.target.value })}
                  className="w-full bg-surface border border-white/5 rounded-2xl px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all"
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest ml-2">Erfahrung / Level</label>
              <select 
                value={extData.level}
                title="Erfahrungslevel auswählen"
                onChange={(e) => setExtData({ ...extData, level: e.target.value })}
                className="w-full bg-surface border border-white/5 rounded-2xl px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all appearance-none"
              >
                <option value="beginner">Anfänger</option>
                <option value="intermediate">Fortgeschritten</option>
                <option value="pro">Profi / Elite</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-neutral-500 uppercase tracking-widest ml-2">Übung</label>
              <input 
                type="text" 
                placeholder="z.B. Liegestütze oder Planche"
                value={extData.exercise}
                onChange={(e) => setExtData({...extData, exercise: e.target.value})}
                className="w-full bg-surface border border-white/5 rounded-2xl px-4 py-3 text-sm text-white focus:border-primary/50 outline-none transition-all"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Output Mode Selection */}
      <div className="bg-surface/50 rounded-2xl p-2 mb-6 border border-white/5 flex gap-1">
        <button 
          onClick={() => setOutputMode("detailed")}
          className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-all ${outputMode === 'detailed' ? 'bg-white/10 text-white' : 'text-neutral-500'}`}
        >
          Pro-Detail
        </button>
        <button 
          onClick={() => setOutputMode("simple")}
          className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-all ${outputMode === 'simple' ? 'bg-white/10 text-white' : 'text-neutral-500'}`}
        >
          Einfach Erklärt
        </button>
      </div>

      <motion.div 
        layout
        className="rounded-[32px] overflow-hidden mb-6 relative border border-white/5 shadow-2xl bg-surface min-h-[220px]" 
      >
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div 
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative aspect-video"
            >
              {file?.type.startsWith("video") ? (
                <video src={preview} autoPlay loop muted playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={preview} className="w-full h-full object-cover" alt="Preview" />
              )}
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              
              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center gap-4">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-12 h-12 rounded-full border-t-2 border-primary border-r-2 border-transparent"
                  />
                  <div className="text-center">
                    <p className="text-xs text-primary font-black uppercase tracking-widest animate-pulse">{analysisPhases[currentPhase]}</p>
                    <p className="text-[9px] text-neutral-500 mt-1 uppercase font-bold tracking-tighter italic">Scanning joints...</p>
                  </div>
                </div>
              )}
              
              <button 
                onClick={() => { setFile(null); setPreview(null); setAnalysis(null); }}
                aria-label="Analyse löschen"
                className="absolute top-4 right-4 w-10 h-10 rounded-2xl bg-black/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all active:scale-90"
              >
                <Trash2 size={18} />
              </button>
            </motion.div>
          ) : (
            <motion.button 
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => fileRef.current?.click()} 
              className="w-full py-16 flex flex-col items-center gap-4 relative group"
            >
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-all duration-500" />
              <div className="w-20 h-20 rounded-[28px] bg-white/5 border border-white/10 flex items-center justify-center shadow-inner relative z-10">
                <UploadCloud size={32} className="text-primary" />
              </div>
              <div className="relative z-10">
                <p className="text-xs text-white font-black uppercase tracking-widest">Upload Training Data</p>
                <p className="text-[9px] text-neutral-600 mt-1 uppercase font-bold">Heavylifting Level Sync Active</p>
              </div>
            </motion.button>
          )}
        </AnimatePresence>
        <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFile} title="Datei auswählen" className="hidden" />
      </motion.div>

      {file && !analysis && (
        <motion.button 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={runAnalysis} 
          disabled={isProcessing}
          className="w-full py-4 rounded-3xl font-black text-xs uppercase tracking-[0.2em] mb-6 transition-all active:scale-[0.98] disabled:opacity-30 bg-primary text-black shadow-[0_10px_30px_rgba(245,158,11,0.2)]"
        >
          {isProcessing ? "Processing Data..." : "Run Core Analysis"}
        </motion.button>
      )}

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl p-4 mb-6 bg-red-500/10 border border-red-500/20"
        >
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle size={14} className="text-red-500" />
            <span className="text-[10px] font-black text-red-500 uppercase">System Error</span>
          </div>
          <p className="text-xs text-red-200/80 font-medium">{error}</p>
        </motion.div>
      )}

      {analysis && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {/* Skill Identify Card */}
          <div className="rounded-[32px] p-6 bg-surface border border-white/5 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4">
                <BrainCircuit size={40} className="text-primary/5" />
             </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-[10px] font-black text-primary italic uppercase tracking-widest">Identified Core Skill</span>
            </div>
            <h2 className="text-xl font-black text-white italic tracking-tighter uppercase">{analysis.skillIdentified}</h2>
            <p className="text-xs text-neutral-400 mt-2 leading-relaxed font-medium">{analysis.overallAssessment}</p>
          </div>

          {/* Kinetic Chain Card */}
          <div className="rounded-[32px] p-6 bg-surface border border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] font-black text-neutral-500 uppercase tracking-[0.2em] italic">Kinetic Chain Scan</h3>
              <Activity size={14} className="text-neutral-700" />
            </div>
            <div className="space-y-5">
              {analysis.chainCheckpoints.map((cp, i) => {
                const sc = statusColors[cp.status] || statusColors.ok;
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex items-start gap-4"
                  >
                    <div className={`w-10 h-10 rounded-2xl ${sc.bg} flex items-center justify-center shrink-0 border border-white/5`}>
                      <sc.icon size={18} className={sc.text} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white uppercase tracking-tight italic">{cp.joint}</span>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>{cp.status}</span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-1 font-medium leading-normal">{cp.observation}</p>
                      {cp.correction && (
                        <div className={`flex items-center gap-1.5 mt-2 py-1 px-2 rounded-lg bg-white/5 border border-white/5 w-fit`}>
                           <Zap size={10} className="text-primary" />
                           <span className="text-[10px] font-bold text-neutral-200">{cp.correction}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {analysis.weakLinks.length > 0 && (
              <div className="rounded-[32px] p-6 bg-surface border border-white/5">
                <h3 className="text-[11px] font-black text-red-500 uppercase tracking-[0.2em] italic mb-4">Critical Weak Links</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.weakLinks.map((wl, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black flex items-center gap-2">
                       <AlertCircle size={10} />
                       {wl}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.compensationPatterns.length > 0 && (
              <div className="rounded-[32px] p-6 bg-surface border border-white/5">
                <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] italic mb-4">Compensations</h3>
                <div className="space-y-2">
                  {analysis.compensationPatterns.map((cp, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
                       <Target size={14} className="text-primary/60" />
                       <span className="text-[11px] text-neutral-300 font-bold">{cp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-[32px] p-6 bg-surface border border-white/5">
            <h3 className="text-[11px] font-black text-accent uppercase tracking-[0.2em] italic mb-6">Drill Protocol</h3>
            <div className="space-y-6">
              {analysis.prioritizedCorrections.map((c) => (
                <div key={c.priority} className="relative pl-8">
                  <div className="absolute left-0 top-0 w-6 h-6 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-[10px] font-black text-accent italic">
                    {c.priority}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-black text-white italic uppercase tracking-tight">{c.correction}</span>
                    <div className="p-3 rounded-2xl bg-black border border-white/5 mt-1">
                       <div className="flex items-center gap-2 mb-1">
                          <Maximize2 size={10} className="text-primary" />
                          <span className="text-[9px] text-neutral-500 font-black uppercase tracking-widest">Target Drill</span>
                       </div>
                       <p className="text-[11px] text-neutral-300 font-bold">{c.drill}</p>
                    </div>
                    <p className="text-[10px] text-neutral-600 mt-2 italic font-medium">Rationale: {c.rationale}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] p-6 bg-gradient-to-br from-primary/20 to-transparent border border-primary/20 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
               <ShieldCheck size={16} className="text-primary" />
               <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] italic">Bio-Evolution</h3>
            </div>
            <p className="text-sm text-white italic font-black leading-relaxed tracking-tight">{analysis.progressionRecommendation}</p>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={sendToCoach}
            className="w-full py-4 rounded-3xl bg-neutral-900 border border-primary/30 text-primary text-xs font-black uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-3 active:bg-primary active:text-black transition-all"
          >
            Sync with Intelligence
            <ChevronRight size={16} />
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
