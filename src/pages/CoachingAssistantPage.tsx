import React, { useState, useRef, useEffect } from "react";
import { useAppState } from "../context/useAppState";
import { AtlasService } from "../services/atlasService";
import { ATLAS_COACH_PROMPT } from "../services/atlasPersona";
import { EXERCISE_LIBRARY, RESISTANCE_BANDS } from "../context/AppData";
import type { Exercise, SetLog } from "../context/AppTypes";
import { 
  Send, 
  Bot, 
  User, 
  Activity, 
  ShieldCheck, 
  ChevronRight,
  Target,
  BrainCircuit,
  Timer,
  Info,
  Dumbbell,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Sub-Components ---

/**
 * PhysicsBadge: Displays a physical metric (e.g., Intensity, Readiness).
 * Provides objective data about training load and systemic recovery.
 */
interface PhysicsBadgeProps {
  label: string;
  value: string | number;
  unit: string;
  icon: React.ElementType;
  color: string;
  detail?: string;
  isDot?: boolean;
  dotColor?: string;
}

const PhysicsBadge = ({ label, value, unit, icon: Icon, color, detail, isDot, dotColor }: PhysicsBadgeProps) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col gap-0.5 flex-1 min-w-[85px] p-3 rounded-2xl bg-[#0D0D0D]/60 border border-white/5 backdrop-blur-md text-left"
  >
    <div className="flex items-center gap-1.5 mb-1">
      {isDot ? (
        <div className={`w-2 h-2 rounded-full ${dotColor}`} />
      ) : (
        <Icon size={12} className={color} />
      )}
      <span className="text-[8px] text-neutral-500 font-black uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex items-baseline gap-0.5">
      <span className="text-[14px] text-white font-black italic uppercase">{value}</span>
      {unit && <span className="text-[8px] text-neutral-500 font-bold uppercase ml-0.5">{unit}</span>}
    </div>
    {detail && <div className="text-[8px] text-neutral-600 font-black uppercase tracking-tight truncate mt-0.5">{detail}</div>}
  </motion.div>
);

const ExerciseCard = ({ exercise, setLogs, onUpdateSet, isOutdoor }: { 
  exercise: Exercise; 
  setLogs: SetLog[]; 
  // eslint-disable-next-line no-unused-vars
  onUpdateSet: (si: number, f: keyof SetLog, v: any) => void; 
  isOutdoor?: boolean;
}) => {
  const isIsometric = exercise.type === "ISOMETRIC";
  const showBandSelector = exercise.category === "SKILL" || (exercise.category === "WEIGHTED" && isOutdoor);

  return (
    <div className="rounded-2xl overflow-hidden mb-4 bg-[#141414] border border-white/5 shadow-xl">
      <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex-1 text-left flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
             <Dumbbell size={16} className="text-primary" />
          </div>
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-tight italic">{exercise.name}</h4>
            <span className="text-[8px] text-neutral-600 uppercase font-bold tracking-widest">{exercise.category} • {exercise.type}</span>
          </div>
          {exercise.is_555_system && (
            <div className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-amber-500 text-[8px] font-black tracking-tighter">
              555 SSC
            </div>
          )}
        </div>
      </div>
      
      <div className="w-full overflow-x-auto no-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/40 text-[8px] text-neutral-600 uppercase font-black tracking-widest border-b border-white/5">
              <th className="px-4 py-3 w-10">Set</th>
              <th className="px-4 py-3 w-24">
                {exercise.is_555_system ? "Reps (5s Ecc)" : (isIsometric ? "Hold (s)" : "Reps")}
              </th>
              {exercise.category === "WEIGHTED" && !isOutdoor && <th className="px-4 py-3 w-20">kg</th>}
              {showBandSelector && <th className="px-4 py-3 w-24">Band</th>}
              <th className="px-4 py-3 w-16 text-center">RPE</th>
            </tr>
          </thead>
          <tbody>
            {setLogs.map((set, si) => (
              <tr key={si} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 text-[9px] font-black text-neutral-700">{si + 1}</td>
                <td className="px-4 py-3">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={String(set.reps_or_hold || "")} 
                    onChange={(e) => onUpdateSet(si, "reps_or_hold", e.target.value)}
                    placeholder={exercise.is_555_system ? "5" : "0"}
                    aria-label={`Set ${si + 1} reps or hold`}
                    className="w-full bg-transparent border-0 text-primary font-black focus:ring-0 p-0 text-xs"
                  />
                </td>
                {exercise.category === "WEIGHTED" && !isOutdoor && (
                  <td className="px-4 py-3">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={String(set.weight || "")} 
                      onChange={(e) => onUpdateSet(si, "weight", Number(e.target.value) || 0)}
                      placeholder="0"
                      aria-label={`Set ${si + 1} weight`}
                      className="w-full bg-transparent border-0 text-blue-400 font-black focus:ring-0 p-0 text-xs"
                    />
                  </td>
                )}
                {showBandSelector && (
                  <td className="px-4 py-3">
                    <select 
                      value={set.band_id || "NONE"}
                      onChange={(e) => onUpdateSet(si, "band_id", e.target.value)}
                      aria-label={`Set ${si + 1} band selector`}
                      className={`w-full bg-transparent border-0 text-[9px] font-black focus:ring-0 p-0 uppercase appearance-none cursor-pointer text-primary`}
                    >
                      {RESISTANCE_BANDS.map(b => (
                        <option key={b.id} value={b.id} className="bg-[#050505] text-white">{b.name}</option>
                      ))}
                    </select>
                  </td>
                )}
                <td className="px-4 py-3 text-center">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={String(set.rpe || "")} 
                    onChange={(e) => onUpdateSet(si, "rpe", Number(e.target.value) || 0)}
                    placeholder="0"
                    aria-label={`Set ${si + 1} RPE`}
                    className="w-full bg-transparent border-0 text-white font-black focus:ring-0 p-0 text-xs text-center"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// eslint-disable-next-line no-unused-vars
const ChatBubble = ({ message, onChipClick }: { message: any, onChipClick?: (chip: string) => void }) => {
  const isCoach = message.role === "model" || message.role === "coach";
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: isCoach ? -20 : 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      className={`flex ${isCoach ? "justify-start" : "justify-end"} mb-6`}
    >
      <div className={`flex gap-3 max-w-[90%] ${isCoach ? "flex-row" : "flex-row-reverse"}`}>
        <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
          isCoach ? "bg-primary text-black shadow-primary/20" : "bg-neutral-800 text-white shadow-black/40"
        }`}>
          {isCoach ? <Bot size={18} /> : <User size={18} />}
        </div>
        
        <div className="flex flex-col gap-2">
          <div className={`relative px-4 py-3 rounded-2xl text-[13px] leading-relaxed shadow-xl border ${
            isCoach 
              ? "bg-[#141414] text-neutral-200 rounded-tl-none border-white/5 overflow-hidden" 
              : "bg-primary text-black font-semibold rounded-tr-none border-primary/20"
          }`}>
            {isCoach && (
              <div className="absolute top-0 right-0 p-1 opacity-5">
                <BrainCircuit size={40} />
              </div>
            )}
            {message.text}
            
            <div className={`text-[8px] mt-2 font-mono flex items-center gap-1 opacity-40 ${isCoach ? "text-neutral-500" : "text-black"}`}>
              <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              {isCoach && <span>• ATLAS AI LOGIC v1.0 (STITCH)</span>}
            </div>
          </div>

          {isCoach && message.chips && onChipClick && (
            <div className="flex flex-wrap gap-2 mt-1">
              {message.chips.map((chip: string) => (
                <button
                  key={chip}
                  onClick={() => onChipClick(chip)}
                  className="px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-[10px] font-black uppercase hover:bg-primary hover:text-black transition-all active:scale-95 shadow-sm"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// --- Main Page ---

export function CoachingAssistantPage() {
  const { 
    apiKey, 
    chatHistory, 
    addChatMessage, 
    profile, 
    currentGateCheck,
    sessions,
    timerSeconds,
    timerRunning,
    trainingDays,
    activeDayIndex,
    setActiveDayIndex,
    setActiveTab,
    isOutdoorMode
  } = useAppState();

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeSubTab, setActiveSubTab] = useState<"agent" | "training" | "archive">("agent");

  // Training Session State
  const [activeSessionLogs, setActiveSessionLogs] = useState<SetLog[]>([]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userQuery = input.trim();
    setInput("");
    
    const userMsg = {
      id: Date.now().toString(),
      role: "user" as const,
      text: userQuery,
      timestamp: Date.now()
    };
    addChatMessage(userMsg);
    
    setIsTyping(true);

    try {
      const response = await AtlasService.getAtlasResponse(
        apiKey,
        chatHistory,
        profile,
        currentGateCheck,
        sessions,
        userQuery,
        ATLAS_COACH_PROMPT
      );

      addChatMessage({
        id: (Date.now() + 1).toString(),
        role: "model",
        text: response.text,
        chips: response.chips,
        videoUrl: response.videoUrl,
        timestamp: Date.now()
      });
    } catch (error: any) {
      addChatMessage({
        id: (Date.now() + 1).toString(),
        role: "model",
        text: `⚠️ Fehler: ${error.message || "Verbindung zu Atlas fehlgeschlagen."}`,
        timestamp: Date.now()
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleChipClick = (text: string) => {
    // Special Navigation Logic for Chips
    if (text.toLowerCase().includes("luf-a") || text.toLowerCase().includes("luf-b")) {
      const dayIdx = text.toLowerCase().includes("luf-a") ? 0 : 1;
      setActiveDayIndex(dayIdx);
      setActiveSubTab("training");
      return;
    }
    
    if (text.toLowerCase().includes("analyse") || text.toLowerCase().includes("vision")) {
      setActiveTab(2); // Vision AI Tab
      return;
    }

    setInput(text);
    setTimeout(() => {
       const btn = document.getElementById('chat-send-btn');
       btn?.click();
    }, 100);
  };

  const updateSetLog = (exId: string, si: number, field: keyof SetLog, value: any) => {
     setActiveSessionLogs(prev => {
        const next = [...prev];
        const existingIdx = next.findIndex(l => l.exercise_id === exId && l.set_number === si + 1);
        if (existingIdx >= 0) {
           next[existingIdx] = { ...next[existingIdx], [field]: value };
        } else {
           next.push({ 
             exercise_id: exId, 
             set_number: si + 1, 
             reps_or_hold: field === "reps_or_hold" ? value : "",
             rpe: field === "rpe" ? value : 0,
             [field]: value 
           });
        }
        return next;
     });
  };

  // Human-Centric Data for UI
  const plannedRPE = "7-8"; 
  const cnsStatus = currentGateCheck.cns_ready ? "OPTIMAL" : "FATIGUED";

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-[#050505] text-white overflow-hidden">
      
      {/* Header / Metrics Bar */}
      <header className="px-4 py-4 border-b border-white/5 bg-[#0A0A0A]/90 backdrop-blur-md z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <motion.div 
               animate={{ scale: [1, 1.25, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_rgba(245,158,11,0.8)]" 
            />
            <h1 className="text-xs font-black tracking-widest uppercase text-white">ATLAS COACH HUB</h1>
            <span className="text-[8px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-full border border-primary/30 font-black tracking-widest">PROGRESSIVE COACHING</span>
          </div>
          <div className="flex items-center gap-4">
             {timerRunning && (
               <div className="flex items-center gap-1.5 text-primary animate-pulse">
                 <Timer size={14} />
                 <span className="text-xs font-mono font-bold">{Math.floor(timerSeconds/60)}:{(timerSeconds%60).toString().padStart(2,'0')}</span>
               </div>
             )}
             <Activity size={18} className="text-neutral-500 hover:text-primary transition-colors cursor-pointer" />
          </div>
        </div>

        {/* Physics & Bio Stats Row */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          <PhysicsBadge label="Intensity" value={plannedRPE} unit="RPE" icon={Target} color="text-primary" detail="Planned Target" isDot dotColor="bg-primary" />
          <PhysicsBadge label="CNS Ready" value={cnsStatus} unit="%" icon={Activity} color="text-blue-400" detail="Systemic Recovery" />
          <PhysicsBadge label="SSC Phase" value={profile.periodization.currentPhase} unit="" icon={ShieldCheck} color="text-green-500" detail="Tendon Integrity" />
          <PhysicsBadge label="Workload" value="HIGH" unit="" icon={Target} color="text-purple-400" detail={`Woche ${profile.periodization.currentWeek}`} isDot dotColor="bg-purple-500" />
        </div>
      </header>

      {/* Sub-Navigation Tabs */}
      <div className="flex px-4 py-3 gap-6 bg-[#0A0A0A] border-b border-white/5">
        {[
          { id: "agent", label: "Agent (Advice)", icon: BrainCircuit },
          { id: "training", label: "Training (Plan)", icon: Target },
          { id: "archive", label: "Archive (Logic)", icon: Activity },
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-2 transition-all relative ${
              activeSubTab === tab.id ? "text-primary" : "text-neutral-600"
            }`}
          >
            <tab.icon size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
            {activeSubTab === tab.id && (
              <motion.div 
                layoutId="activeTabBadge"
                className="absolute -bottom-[13px] left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(245,158,11,0.5)]" 
              />
            )}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto scroll-smooth relative no-scrollbar" ref={scrollRef}>
        <AnimatePresence mode="wait">
          <>
          {activeSubTab === "agent" && (
            <motion.div 
              key="agent-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="px-4 py-6"
            >
              {chatHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-[420px] text-center px-6">
                  <div className="w-16 h-16 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mb-6 shadow-lg shadow-primary/5">
                    <Bot size={34} className="text-primary" />
                  </div>
                  <h2 className="text-base font-black mb-1.5 text-white uppercase tracking-widest italic">PLAN INTELLIGENCE V2.5</h2>
                  <p className="text-[10px] text-neutral-500 leading-relaxed mb-8 font-bold max-w-xs uppercase tracking-tight">
                    Analysiere Daten für <span className="text-primary font-black">Sascha (92kg)</span>.<br/> 
                    ZNS-Readiness kalibriert. Fokus: LUF-Protokoll.
                  </p>
                  <div className="flex flex-col gap-2.5 w-full max-w-sm">
                    {[
                      "Erstelle Plan für Phase 2 (Akkumulation)",
                      "Checke Last-Index für Straddle Planche",
                      "Wie steht es um meine Sehnen-Adaption?",
                      "Psoas ist tight, was tun?"
                    ].map(q => (
                      <button 
                        key={q}
                        onClick={() => handleChipClick(q)}
                        className="flex items-center justify-between py-3.5 px-5 rounded-2xl bg-[#0D0D0D]/80 border border-white/5 text-left text-[10px] font-black uppercase tracking-widest text-neutral-300 hover:bg-neutral-900 hover:border-white/10 transition-all active:scale-[0.98]"
                      >
                        {q}
                        <ChevronRight size={14} className="text-neutral-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatHistory.map((msg) => (
                <ChatBubble key={msg.id} message={msg} onChipClick={handleChipClick} />
              ))}

              {isTyping && (
                <div className="flex justify-start mb-4">
                  <div className="bg-[#141414] p-3 rounded-2xl rounded-tl-none border border-white/5">
                    <div className="flex gap-1.5 items-center">
                      <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-primary rounded-full" />
                      <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-primary rounded-full" />
                      <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeSubTab === "training" && (
            <motion.div 
              key="training-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="px-4 py-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase italic tracking-widest">Training Session</h3>
                  <p className="text-[9px] text-primary font-bold uppercase mt-1">Active Routine: {trainingDays[activeDayIndex]?.name}</p>
                </div>
                <div className="flex gap-2">
                    {trainingDays.map((d, i) => (
                      <button 
                        key={d.id}
                        onClick={() => setActiveDayIndex(i)}
                        className={`w-8 h-8 rounded-xl text-[10px] font-black border transition-all ${activeDayIndex === i ? 'bg-primary border-primary text-black shadow-[0_0_15px_rgba(255,115,0,0.3)]' : 'bg-white/5 border-white/10 text-neutral-500 hover:border-white/20'}`}
                      >
                        {d.id.split('-')[1] || d.day_of_week.charAt(0)}
                      </button>
                   ))}
                </div>
              </div>

              <div className="space-y-4">
                {trainingDays[activeDayIndex]?.blocks.map(block => (
                   <div key={block.name}>
                      <h4 className="text-[9px] font-black text-neutral-600 uppercase tracking-widest mb-3 italic">{block.name}</h4>
                      {block.exercises.map(be => {
                         const ex = EXERCISE_LIBRARY.find(e => e.id === be.exercise_id);
                         if (!ex) return null;
                         
                         const numSets = be.override_sets || be.sets || ex.default_sets || 3;
                         const logs = Array.from({ length: numSets }).map((_, i) => {
                            return activeSessionLogs.find(l => l.exercise_id === ex.id && l.set_number === i + 1) || {
                               exercise_id: ex.id,
                               set_number: i + 1,
                               reps_or_hold: be.override_reps || ex.default_reps_or_hold || "",
                               rpe: 0
                            };
                         });

                         return (
                           <ExerciseCard 
                              key={ex.id}
                              exercise={ex}
                              setLogs={logs}
                              onUpdateSet={(si, field, val) => updateSetLog(ex.id, si, field, val)}
                              isOutdoor={isOutdoorMode}
                           />
                         );
                      })}
                   </div>
                ))}
              </div>

              <button className="w-full py-4 mt-8 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                 Finish & Sync with Atlas
              </button>
            </motion.div>
          )}

          {activeSubTab === "archive" && (
            <motion.div 
              key="archive-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="px-4 py-8"
            >
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase italic tracking-widest">Exercise Archive</h3>
                  <p className="text-[9px] text-neutral-500 font-bold uppercase mt-1">Difficulty & Form Cues</p>
                </div>
                <BookOpen size={20} className="text-neutral-700" />
              </div>

              <div className="space-y-6">
                {/* Human-Centric Logic Display for Archiv */}
                <div className="rounded-[40px] bg-[#141414] border border-white/5 p-6 shadow-2xl">
                   <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Intensity Calibration (RPE)
                   </h4>
                   <div className="space-y-3">
                      {EXERCISE_LIBRARY.filter(e => e.category === "SKILL").map(ex => (
                        <div key={ex.id} className="p-4 rounded-3xl bg-black/40 border border-white/5 flex items-center justify-between group hover:border-primary/20 transition-all">
                          <div>
                            <span className="text-[11px] font-black text-white italic">{ex.name}</span>
                            <div className="flex gap-2 mt-1">
                               <span className="text-[7px] text-neutral-600 font-bold uppercase">SSC: 12 Weeks</span>
                            </div>
                          </div>
                          <div className="text-right">
                             <span className="text-xs font-black text-primary">
                                {ex.type === "ISOMETRIC" ? "Target RPE 8" : "RPE 7-9"}
                             </span>
                             <span className="text-[7px] text-neutral-700 font-bold block uppercase mt-0.5">Effort Level</span>
                          </div>
                        </div>
                      ))}
                   </div>
                </div>

                {/* Vision Agent Refocus */}
                <div className="p-8 rounded-[40px] bg-primary/5 border border-primary/10 text-center">
                  <Bot size={24} className="mx-auto text-primary mb-3" />
                  <h4 className="text-[11px] font-black text-white uppercase mb-2">Vision Agent: Wirkungskette</h4>
                  <p className="text-[10px] text-neutral-400 font-medium leading-relaxed">
                    Der Vision-Agent analysiert deine Technik, bewertet die <span className="text-primary">Wirkungskette</span> und identifiziert das <span className="text-primary">schwächste Bindeglied</span> in deiner Form.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
          </>
        </AnimatePresence>
      </main>

      {/* Input Area (Only for Agent Tab) */}
      {activeSubTab === "agent" && (
        <footer className="p-4 bg-[#0A0A0A]/95 border-t border-white/5">
          <div className="flex items-center gap-1.5 mb-2.5 px-2">
             <Info size={11} className="text-neutral-500" />
             <p className="text-[8px] text-neutral-600 uppercase font-black tracking-widest">Atlas synchronisiert mit LUF-Protokoll V1.0 (Heavyweight)</p>
          </div>
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Frag Coach Atlas..."
              className="w-full bg-[#141414] border border-white/5 rounded-2xl py-4 pl-5 pr-14 text-xs focus:outline-none focus:border-primary/40 transition-all text-white font-bold"
            />
            <button 
              id="chat-send-btn"
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              aria-label="Nachricht an Atlas senden"
              className="absolute right-2.5 w-9 h-9 rounded-full bg-primary flex items-center justify-center text-black hover:bg-amber-400 disabled:opacity-30 transition-all active:scale-90 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
            >
              <Send size={16} />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
