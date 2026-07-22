import * as React from "react";
import { useAppState } from "../context/useAppState";
import type { 
  Exercise, WorkoutSession, GateCheck, SetLog
} from "../context/AppTypes";
import { EXERCISE_LIBRARY, RESISTANCE_BANDS } from "../context/AppData";

// --- Components ---

const ExerciseCard = ({ exercise, setLogs, onUpdateSet, targetRpe, isOutdoor, blockNote }: { 
  exercise: Exercise; 
  setLogs: SetLog[]; 
  // eslint-disable-next-line no-unused-vars
  onUpdateSet: (index: number, field: keyof SetLog, value: any) => void; 
  targetRpe?: number;
  isOutdoor?: boolean;
  blockNote?: string;
}) => {
  const isIsometric = exercise.type === "ISOMETRIC";
  const showBandSelector = exercise.category === "SKILL" || (exercise.category === "WEIGHTED" && isOutdoor);

  return (
    <div className="rounded-xl overflow-hidden mb-4 bg-neutral-900/40 border border-white/5">
      <div className="p-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex-1 text-left flex items-center gap-2">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-tight">{exercise.name}</h4>
            <span className="text-[10px] text-neutral-500 uppercase">{exercise.category} • {exercise.type}</span>
          </div>
          {exercise.is_555_system && (
            <div className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-amber-500 text-[10px] font-black tracking-tighter">
              555
            </div>
          )}
        </div>
        <button 
          onClick={(e) => { 
            e.stopPropagation(); 
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'video/*';
            input.onchange = (ev: any) => {
              const file = ev.target.files?.[0];
              if (file) {
                alert(`Video "${file.name}" bereit für POST-SET REVIEW. Analyse startet im Dashboard.`);
                // In a real app, this would trigger an upload to Firebase Storage
              }
            };
            input.click();
          }}
          className="p-1.5 rounded bg-primary/10 hover:bg-primary/20 border border-primary/30 transition-colors text-primary flex items-center gap-1.5"
          title="Video für Post-Set Analyse hochladen (nur nach dem Satz)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
          <span className="text-[9px] font-bold uppercase">Post-Set Sync</span>
        </button>
      </div>
      
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/20 text-[10px] text-neutral-500 uppercase font-bold border-b border-white/5">
              <th className="px-3 py-2 w-10">Set</th>
              <th className="px-3 py-2 w-24">
                {exercise.is_555_system ? "Reps (5s Ecc)" : (isIsometric ? "Hold (s)" : "Reps")}
              </th>
              {exercise.category === "WEIGHTED" && !isOutdoor && <th className="px-3 py-2 w-20">kg</th>}
              {showBandSelector && <th className="px-3 py-2 w-24">Band</th>}
              <th className="px-3 py-2 w-16">Target</th>
              <th className="px-3 py-2 w-16">RPE</th>
              <th className="px-3 py-2">Notiz</th>
            </tr>
          </thead>
          <tbody>
            {setLogs.map((set, si) => (
              <tr key={si} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <td className="px-3 py-2 text-[10px] font-mono text-neutral-600">{si + 1}</td>
                <td className="px-3 py-2">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={String(set.reps_or_hold || "")} 
                    onChange={(e) => onUpdateSet(si, "reps_or_hold", e.target.value)}
                    placeholder={exercise.is_555_system ? "5" : "0"}
                    title={exercise.is_555_system ? "Anzahl der 5s Negativ-Reps" : "Wiederholungen oder Haltezeit"}
                    className="w-full bg-transparent border-0 text-primary font-bold focus:ring-0 p-0 text-sm"
                  />
                </td>
                {exercise.category === "WEIGHTED" && !isOutdoor && (
                  <td className="px-3 py-2">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={String(set.weight || "")} 
                      onChange={(e) => onUpdateSet(si, "weight", Number(e.target.value) || 0)}
                      placeholder="0"
                      title="Zusatzgewicht in kg"
                      className="w-full bg-transparent border-0 text-blue-400 font-bold focus:ring-0 p-0 text-sm"
                    />
                  </td>
                )}
                {showBandSelector && (
                  <td className="px-3 py-2">
                    <select 
                      value={set.band_id || "NONE"}
                      onChange={(e) => onUpdateSet(si, "band_id", e.target.value)}
                      title="Widerstandsband wählen"
                      className={`w-full bg-transparent border-0 text-[10px] font-bold focus:ring-0 p-0 uppercase appearance-none cursor-pointer text-primary`}
                    >
                      {RESISTANCE_BANDS.map(b => (
                        <option key={b.id} value={b.id} className="bg-neutral-900 text-white">{b.name}</option>
                      ))}
                    </select>
                  </td>
                )}
                <td className="px-3 py-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-primary/60">@{targetRpe || 7}</span>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={String(set.rpe || "")} 
                    onChange={(e) => onUpdateSet(si, "rpe", Number(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full bg-transparent border-0 text-white font-bold focus:ring-0 p-0 text-sm"
                  />
                </td>
                <td className="px-3 py-2">
                  <input 
                    type="text" 
                    value={set.notes || ""} 
                    onChange={(e) => onUpdateSet(si, "notes", e.target.value)}
                    placeholder="..." 
                    className="w-full bg-transparent border-0 text-neutral-400 italic focus:ring-0 p-0 text-[11px]" 
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {blockNote && (
        <div className="px-3 py-1.5 bg-primary/10 border-t border-primary/10">
          <p className="text-[10px] text-primary font-black uppercase tracking-widest italic">Coach Hinweis: {blockNote}</p>
        </div>
      )}
      
      {exercise.technique_cues && (
        <div className="px-3 py-2 bg-black/10">
          <p className="text-[9px] text-neutral-600 uppercase tracking-widest font-bold mb-1">Cues</p>
          <p className="text-[10px] text-neutral-500 leading-tight">{exercise.technique_cues.join(" • ")}</p>
        </div>
      )}
    </div>
  );
}

function BaselineTable({ 
  onSave 
}: { 
  // eslint-disable-next-line no-unused-vars
  onSave: (data: any) => void 
}) {
  const [data, setData] = React.useState({
    planche_hold: "",
    front_lever_hold: "",
    weighted_dips_5rm: "",
    weighted_pullups_5rm: "",
    ql_pain: "3",
    glute_bridge_60s: true,
    straddle_flexibility: "7",
    bodyweight: "90"
  });

  return (
    <div className="rounded-2xl bg-neutral-900/80 border border-white/5 overflow-hidden mb-6">
      <div className="p-4 bg-white/5 border-b border-white/10 flex flex-col gap-1">
        <h3 className="text-sm font-bold text-primary uppercase tracking-widest">Baseline Evaluation</h3>
        <p className="text-[10px] text-neutral-500 font-medium">„DAS WIE“: Alle Tests bis zum Formverlust (Form-Failure). Keine Kompensation!</p>
      </div>
      <div className="p-4 space-y-6">
        {/* Max Hold Tests */}
        <section>
          <div className="flex justify-between items-end mb-3">
            <h4 className="text-[10px] font-bold text-neutral-500 uppercase">1. Körpergewicht & Max Holds</h4>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
              <label className="block text-[9px] text-neutral-600 uppercase mb-1">Gewicht (kg)</label>
              <input type="text" inputMode="numeric" value={data.bodyweight} onChange={e => setData({...data, bodyweight: e.target.value})} placeholder="84" className="bg-transparent text-white font-bold text-lg outline-none w-full" />
            </div>
            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
              <label className="block text-[9px] text-neutral-600 uppercase mb-1">Straddle Planche</label>
              <input type="text" inputMode="numeric" value={data.planche_hold} onChange={e => setData({...data, planche_hold: e.target.value})} placeholder="0" className="bg-transparent text-white font-bold text-lg outline-none w-full" />
            </div>
            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
              <label className="block text-[9px] text-neutral-600 uppercase mb-1">Half-Lay FL</label>
              <input type="text" inputMode="numeric" value={data.front_lever_hold} onChange={e => setData({...data, front_lever_hold: e.target.value})} placeholder="0" className="bg-transparent text-white font-bold text-lg outline-none w-full" />
            </div>
          </div>
        </section>

        {/* Strength Benchmarks */}
        <section>
          <h4 className="text-[10px] font-bold text-neutral-500 uppercase mb-3">2. Strength Benchmarks (5RM kg)</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
              <label className="block text-[9px] text-neutral-600 uppercase mb-1">Weighted Dips</label>
              <input type="text" inputMode="numeric" value={data.weighted_dips_5rm} onChange={e => setData({...data, weighted_dips_5rm: e.target.value})} placeholder="+0" className="bg-transparent text-blue-400 font-bold text-lg outline-none w-full" />
            </div>
            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
              <label className="block text-[9px] text-neutral-600 uppercase mb-1">Weighted Pull-ups</label>
              <input type="text" inputMode="numeric" value={data.weighted_pullups_5rm} onChange={e => setData({...data, weighted_pullups_5rm: e.target.value})} placeholder="+0" className="bg-transparent text-blue-400 font-bold text-lg outline-none w-full" />
            </div>
          </div>
        </section>

        {/* Physio Check */}
        <section>
          <h4 className="text-[10px] font-bold text-neutral-500 uppercase mb-3">3. Physio Gate-Checks</h4>
          <div className="space-y-3">
            <div className="bg-black/20 p-3 rounded-xl border border-white/5 flex items-center justify-between">
              <div>
                <label className="block text-[9px] text-neutral-600 uppercase mb-1">QL Pain Level (1-10)</label>
                <input type="range" min="1" max="10" value={data.ql_pain} title="QL Schmerzlevel Schieberegler" onChange={e => setData({...data, ql_pain: e.target.value})} className="w-32 accent-primary" />
              </div>
              <span className="text-xl font-bold text-primary">{data.ql_pain}</span>
            </div>
            <button 
              onClick={() => setData({...data, glute_bridge_60s: !data.glute_bridge_60s})}
              className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${data.glute_bridge_60s ? "atlas-check-success" : "atlas-check-default"}`}
            >
              <span className="text-[11px] text-white">Glute Bridge Hold (60s)</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${data.glute_bridge_60s ? "bg-green-500 border-green-500" : "border-neutral-700"}`}>
                {data.glute_bridge_60s && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="4"><path d="M20 6L9 17l-5-5"/></svg>}
              </div>
            </button>
          </div>
        </section>

        <button 
          onClick={() => onSave(data)}
          className="w-full py-4 mt-2 rounded-2xl bg-primary text-black font-bold text-sm"
        >
          TESTWERTE SPEICHERN & BEENDEN
        </button>
      </div>
    </div>
  );
}

function GateCheckView({ 
  gateCheck, 
  onUpdate,
  isOutdoor,
  onOutdoorToggle
}: { 
  gateCheck: GateCheck, 
  // eslint-disable-next-line no-unused-vars
  onUpdate: (gc: Partial<GateCheck>) => void,
  isOutdoor: boolean,
  // eslint-disable-next-line no-unused-vars
  onOutdoorToggle: (v: boolean) => void
}) {
  const items = [
    { key: "fit", label: "Fit & ready?", type: "toggle" },
    { key: "ql_free", label: "QL frei (Psoas-Status)?", type: "toggle" },
    { key: "tape_ok", label: "Tape geklebt?", type: "toggle" },
    { key: "sleep_quality", label: "Schlaf-Qualität", type: "select", options: ["GOOD", "AVERAGE", "POOR"] },
    { key: "cns_ready", label: "ZNS-Power (CNS Readiness)?", type: "toggle" }
  ];

  return (
    <div className="rounded-2xl p-4 mb-4 bg-surface border border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-primary flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          READY-TO-TRAIN CHECK
        </h3>
        {/* PARKING / OUTDOOR TOGGLE */}
        <button 
          onClick={() => onOutdoorToggle(!isOutdoor)}
          className={`px-3 py-1.5 rounded-full border text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${isOutdoor ? 'bg-amber-500/20 border-amber-500/50 text-amber-500' : 'bg-white/5 border-white/10 text-neutral-500'}`}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          {isOutdoor ? "Park Modus AN" : "Park Modus AUS"}
        </button>
      </div>
      <div className="space-y-3">
        {items.map(item => (
          <div key={item.key} className="w-full">
            {item.type === "toggle" ? (
              <button 
                onClick={() => onUpdate({ [item.key]: !((gateCheck as any)[item.key]) })}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${(gateCheck as any)[item.key] ? "atlas-check-success" : "atlas-check-default"}`}
              >
                <span className="text-xs font-medium text-neutral-300">{item.label}</span>
                <div 
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${(gateCheck as any)[item.key] ? "atlas-dot-success" : "atlas-dot-default"}`}
                >
                  {(gateCheck as any)[item.key] && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="4"><path d="M20 6L9 17l-5-5"/></svg>}
                </div>
              </button>
            ) : (
              <div className="p-3 rounded-xl border border-white/5 bg-white/5">
                <label className="block text-[10px] text-neutral-500 uppercase font-bold mb-2">{item.label}</label>
                <div className="flex gap-2">
                  {item.options?.map(opt => (
                    <button 
                      key={opt}
                      onClick={() => onUpdate({ [item.key]: opt })}
                      className={`flex-1 py-2 text-[10px] font-bold rounded-lg border transition-all ${((gateCheck as any)[item.key] === opt) ? 'bg-primary border-primary text-black' : 'bg-black/20 border-white/5 text-neutral-500'}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Main Component ---

export function TrainingTab() {
  const { 
    trainingDays, 
    activeDayIndex, 
    setActiveDayIndex,
    bodyWeight,
    setBodyWeight,
    sessions,
    addSession,
    profile,
    setProfile,
    advanceWeek,
    isOutdoorMode,
    setIsOutdoorMode,
    setActiveTab
  } = useAppState();

  const [trainingPhase, setTrainingPhase] = React.useState<"CHOOSE" | "GATE" | "PREP" | "BASELINE" | "WORKOUT" | "POST_WORKOUT">("CHOOSE");
  const [gateCheck, setGateCheck] = React.useState<GateCheck>({ 
    fit: true, 
    ql_free: true, 
    tape_ok: false,
    sleep_quality: 'GOOD',
    cns_ready: true 
  });
  const [currentSession, setCurrentSession] = React.useState<Partial<WorkoutSession> | null>(null);
  const [sessionStartTime, setSessionStartTime] = React.useState<number | null>(null);
  const [elapsed, setElapsed] = React.useState(0);
  const [focusMode, setFocusMode] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [prepChecked, setPrepChecked] = React.useState<Record<string, boolean>>({});

  // Timer Effect
  React.useEffect(() => {
    let interval: number;
    if (sessionStartTime) {
      interval = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - sessionStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const startTraining = (index: number) => {
    setActiveDayIndex(index);
    if (trainingDays[index].id === "testing") {
      setTrainingPhase("BASELINE");
    } else {
      setTrainingPhase("GATE");
    }
  };

  const proceedToWorkout = () => {
    const day = trainingDays[activeDayIndex];
    setSessionStartTime(Date.now());
    
    // Initialize session with all exercises from all blocks
    const sessionExercises: SetLog[] = [];
    day.blocks.forEach(block => {
      block.exercises.forEach(be => {
        const fullEx = EXERCISE_LIBRARY.find(e => e.id === be.exercise_id);
        if (fullEx) {
          const numSets = be.override_sets || be.sets || fullEx.default_sets || 2;
          for (let i = 0; i < numSets; i++) {
            sessionExercises.push({
              exercise_id: be.exercise_id,
              set_number: i + 1,
              reps_or_hold: be.override_reps || fullEx.default_reps_or_hold || "",
              weight: (fullEx.category === "WEIGHTED") ? 0 : undefined,
              rpe: be.override_rpe || fullEx.default_rpe || 0
            });
          }
        }
      });
    });

    setCurrentSession({
      id: crypto.randomUUID(),
      training_day_id: day.id,
      day_id: day.id,
      date: new Date().toISOString(),
      bodyweight_at_session: String(Number(bodyWeight) || 84),
      gate_check: gateCheck,
      exercises: sessionExercises,
      notes: "",
      total_tut: 0,
      avg_rpe: 0,
      xp_earned: 0,
      ai_feedback: "",
      uploads: []
    });
    setTrainingPhase("WORKOUT");
  };

  const updateSetLog = (index: number, field: keyof SetLog, value: any) => {
    if (!currentSession) return;
    const newEx = [...(currentSession.exercises || [])];
    newEx[index] = { ...newEx[index], [field]: value };
    setCurrentSession({ ...currentSession, exercises: newEx });
  };

  const finishSession = () => {
    if (!currentSession) return;
    
    let earnedXp = 500; // Base XP
    const validSets = currentSession.exercises?.filter(e => e.reps_or_hold && e.reps_or_hold !== "") || [];
    earnedXp += validSets.length * 20;

    let newXp = profile.xp + earnedXp;
    let newLevel = profile.level;
    while (newXp >= newLevel * 1000) {
      newXp -= newLevel * 1000;
      newLevel++;
    }

    const newAchievements = [...(profile.achievements || [])];
    if (sessions.length === 0 && !newAchievements.includes("FIRST_SESSION")) {
      newAchievements.push("FIRST_SESSION");
    }

    setProfile({
      ...profile,
      xp: newXp,
      level: newLevel,
      achievements: Array.from(new Set(newAchievements))
    });

    const finished: WorkoutSession = {
      ...(currentSession as WorkoutSession),
      duration_seconds: elapsed,
      bodyweight_at_session: String(Number(bodyWeight) || 0),
      xp_earned: earnedXp
    };
    addSession(finished);
    advanceWeek();
    setTrainingPhase("CHOOSE");
    setSessionStartTime(null);
    setElapsed(0);
    setCurrentSession(null);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (trainingPhase === "CHOOSE") {
    return (
      <div className="px-4 pt-6 pb-24">
        <header className="mb-8">
          <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none mb-2">Training</h1>
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Wähle deine heutige Routine</p>
        </header>

        <div className="space-y-4">
          {trainingDays.map((day, i) => {
            const isOptional = day.id === "testing";
            const tagLabel = isOptional ? "OPTIONAL" : day.day_of_week;
            
            return (
              <button 
                key={day.id} 
                onClick={() => startTraining(i)}
                className="group w-full p-5 rounded-[24px] text-left border border-white/5 hover:border-primary/20 transition-all duration-300 bg-[#0C0C0C]/80 relative flex flex-col shadow-xl"
              >
                {/* Optional right arrow circle button */}
                <div className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 group-hover:bg-primary group-hover:text-black group-hover:border-primary transition-all duration-300">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </div>

                <div className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-[8px] font-black uppercase tracking-widest inline-block w-max mb-3">
                  {tagLabel}
                </div>

                <h3 className="text-white font-black text-base uppercase italic tracking-tight mb-2 pr-10">{day.name}</h3>
                
                <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-tight flex flex-wrap gap-x-4 gap-y-1">
                  {day.blocks.map((b, idx) => (
                    <span key={b.name} className="whitespace-nowrap">
                      {idx + 1}. {b.name.replace(/^[0-9.\s]+/g, "")} ({b.exercises.length} Ex)
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {sessions.length > 0 && (
          <div className="mt-12">
            <h3 className="text-[8px] font-black text-neutral-600 uppercase tracking-widest mb-4">Letzte Einheiten</h3>
            <div className="space-y-2.5">
              {sessions.slice(0, 3).map(s => (
                <div key={s.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex justify-between items-center">
                  <div>
                    <div className="text-xs font-black text-white uppercase italic">{trainingDays.find(td => td.id === s.day_id)?.name || "Session"}</div>
                    <div className="text-[8px] text-neutral-500 uppercase font-black tracking-widest mt-1">{new Date(s.date).toLocaleDateString()}</div>
                  </div>
                  <div className="text-[10px] text-neutral-400 font-black uppercase">{Math.floor((s.duration_seconds || 0) / 60)} min</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (trainingPhase === "BASELINE") {
    return (
      <div className="px-4 pt-6 pb-20">
        <button onClick={() => setTrainingPhase("CHOOSE")} className="mb-6 flex items-center gap-2 text-neutral-500 text-xs font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Zurück
        </button>
        <BaselineTable onSave={(data) => {
          // Update profile with the new baselines
          const updatedProfile = {
            ...profile,
            pullUp1rm: data.weighted_pullups_5rm ? data.weighted_pullups_5rm : profile.pullUp1rm,
            dip1rm: data.weighted_dips_5rm ? data.weighted_dips_5rm : profile.dip1rm,
            qlStatus: data.ql_pain ? data.ql_pain : profile.qlStatus
          };
          
          if (data.bodyweight) {
            setBodyWeight(data.bodyweight);
          }

          // Generate a completed session item to show in history
          const day = trainingDays[activeDayIndex];
          const finishedSession: WorkoutSession = {
            id: crypto.randomUUID(),
            training_day_id: day.id,
            day_id: day.id,
            date: new Date().toISOString(),
            bodyweight_at_session: String(Number(data.bodyweight) || Number(bodyWeight)),
            gate_check: { fit: true, ql_free: true, tape_ok: true },
            exercises: [],
            notes: "Einstufungstest absolviert.",
            duration_seconds: 1800, // Estimated 30m for a test
            total_tut: 0,
            avg_rpe: 8,
            xp_earned: 500, // Fixed XP for baseline test
            ai_feedback: "Guter Check! Die neuen Baseline-Werte sind in deinem Profil gespeichert. Das System rechnet ab jetzt mit den neuen Werten für deine Progression.",
            uploads: []
          };
          
          // Add XP and level up if needed
          let newXp = updatedProfile.xp + 500;
          let newLevel = updatedProfile.level;
          while (newXp >= newLevel * 1000) {
            newXp -= newLevel * 1000;
            newLevel++;
          }
          
          setProfile({ ...updatedProfile, xp: newXp, level: newLevel });
          addSession(finishedSession);
          setTrainingPhase("CHOOSE");
        }} />
      </div>
    );
  }

  if (trainingPhase === "GATE") {
    const day = trainingDays[activeDayIndex];
    return (
      <div className="px-4 pt-6 pb-20">
        <button onClick={() => setTrainingPhase("CHOOSE")} className="mb-6 flex items-center gap-2 text-neutral-500 text-xs font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Zurück
        </button>
        <h1 className="text-xl font-bold text-white mb-2">{day.name}</h1>
        <p className="text-xs text-neutral-500 mb-6">Bevor wir starten, checken wir deinen Status.</p>
        
        <GateCheckView 
          gateCheck={gateCheck} 
          onUpdate={(update) => setGateCheck(prev => ({ ...prev, ...update }))}
          isOutdoor={isOutdoorMode}
          onOutdoorToggle={setIsOutdoorMode}
        />

        <button 
          onClick={() => setTrainingPhase("PREP")}
          className="w-full py-4 rounded-2xl bg-primary text-black font-bold text-sm shadow-lg shadow-primary/10 transition-all active:scale-[0.98]"
        >
          JETZT AUFWÄRMEN / PREP
        </button>
      </div>
    );
  }

  if (trainingPhase === "PREP") {
    const day = trainingDays[activeDayIndex];
    const prepBlock = day.blocks.find(b => b.name.toUpperCase().includes("PREP") || b.name.toUpperCase().includes("WARM-UP"));
    return (
      <div className="px-4 pt-6 pb-20">
        <button onClick={() => setTrainingPhase("GATE")} className="mb-6 flex items-center gap-2 text-neutral-500 text-xs font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Zurück zum Status
        </button>
        <h1 className="text-xl font-bold text-white mb-2">Warm-Up & Activation</h1>
        <p className="text-xs text-neutral-500 mb-6">Starte deine Priming-Sequenz.</p>
        
        <div className="space-y-4 mb-8">
          {prepBlock?.exercises.map(be => {
            const fullEx = EXERCISE_LIBRARY.find(e => e.id === be.exercise_id);
            if (!fullEx) return null;
            const isChecked = !!prepChecked[be.exercise_id];
            return (
              <div 
                key={be.exercise_id} 
                onClick={() => setPrepChecked(prev => ({ ...prev, [be.exercise_id]: !prev[be.exercise_id] }))}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${isChecked ? 'bg-primary/10 border-primary/30' : 'bg-neutral-900 border-white/5'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center border ${isChecked ? 'bg-primary border-primary' : 'border-neutral-600'}`}>
                      {isChecked && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                    </div>
                    <h4 className={`text-sm font-bold transition-colors ${isChecked ? 'text-primary' : 'text-white'}`}>{fullEx.name}</h4>
                  </div>
                  <span className="text-[10px] text-primary font-mono">{fullEx.default_reps_or_hold}</span>
                </div>
                <p className={`text-[10px] leading-tight mb-2 pl-8 ${isChecked ? 'text-primary/70' : 'text-neutral-500'}`}>{fullEx.technique_cues.join(" • ")}</p>
                <div className="flex gap-2 pl-8">
                   <div className="px-2 py-1 rounded bg-white/5 text-[9px] text-neutral-400 uppercase">Sets: {fullEx.default_sets}</div>
                   {fullEx.rest_seconds > 0 && <div className="px-2 py-1 rounded bg-white/5 text-[9px] text-neutral-400 uppercase">Rest: {fullEx.rest_seconds}s</div>}
                </div>
              </div>
            );
          })}
        </div>

        <button 
          onClick={() => {
            if (day.id === "testing") setTrainingPhase("BASELINE");
            else proceedToWorkout();
          }}
          className="w-full py-4 rounded-2xl bg-white text-black font-bold text-sm shadow-xl transition-all active:scale-[0.98]"
        >
          {day.id === "testing" ? "ZUM BASELINE TEST" : "SESSION STARTEN"}
        </button>
      </div>
    );
  }

  if (trainingPhase === "POST_WORKOUT") {
    return (
      <div className="px-4 pt-6 pb-20 text-center flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mb-6">
           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
        </div>
        <h1 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Session Complete</h1>
        <p className="text-xs text-neutral-500 font-bold mb-10">Daten wurden synchronisiert. Bereit für die Analyse?</p>
        
        <div className="space-y-3 w-full max-w-sm">
          <button 
            onClick={() => {
              finishSession();
              setActiveTab(2); // Vision AI / AnalyseTab
            }}
            className="w-full py-4 rounded-2xl bg-primary text-black font-black text-xs uppercase tracking-widest shadow-[0_10px_30px_rgba(245,158,11,0.2)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            ATLAS VIDEO ANALYSE
          </button>
          
          <button 
            onClick={() => {
              finishSession();
              setActiveTab(0); // Dashboard
            }}
            className="w-full py-4 rounded-2xl bg-neutral-900 text-white font-bold text-xs border border-white/5 uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            Speichern & Schließen
          </button>
        </div>
      </div>
    );
  }

  // WORKOUT PHASE
  const day = trainingDays[activeDayIndex];
  return (
    <div className="px-4 pt-6 pb-32">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-lg font-bold text-white">{day.name}</h1>
            {day.id.startsWith("OLIVER-PLAN") && (
              <span className="px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[8px] font-black uppercase tracking-widest border border-primary/30">
                ATLAS PLANCHE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-primary font-mono">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            {formatTime(elapsed)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setFocusMode(!focusMode)} 
            className={`p-2 rounded-lg border transition-all ${focusMode ? "bg-primary/20 border-primary text-primary" : "bg-neutral-800 border-white/5 text-neutral-500"}`}
            title="Zen Focus Mode"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
          </button>
          <button onClick={() => setTrainingPhase("POST_WORKOUT")} className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-[10px] font-bold border border-white/5 uppercase tracking-wider">
            Beenden
          </button>
        </div>
      </div>

      {(() => {
        const getPhaseStyle = (name: string) => {
          const upper = name.toUpperCase();
          if (upper.includes("WARM-UP")) return "border-blue-500 text-blue-400 bg-[#0f1419]";
          if (upper.includes("SKILL")) return "border-amber-500 text-amber-500 bg-[#0f1419]";
          if (upper.includes("WEIGHTED") || upper.includes("STRENGTH")) return "border-orange-500 text-orange-500 bg-[#0f1419]";
          if (upper.includes("NEGATIV")) return "border-red-500 text-red-500 bg-[#0f1419]";
          if (upper.includes("BALANCE") || upper.includes("ABS")) return "border-cyan-500 text-cyan-400 bg-[#0f1419]";
          if (upper.includes("COOLDOWN")) return "border-purple-500 text-purple-400 bg-[#0f1419]";
          if (upper.includes("HIP OPENING") || upper.includes("GYM")) return "border-emerald-500 text-emerald-400 bg-[#0f1419]";
          return "border-primary text-primary bg-[#0f1419]";
        };

        return day.blocks.map(block => {
          const style = getPhaseStyle(block.name);
          const [borderColor, textColor, bgColor] = style.split(' ');
          
          return (
            <div key={block.name} className={`mb-6 p-4 rounded-xl border-l-4 ${borderColor} ${bgColor} shadow-lg transition-all duration-500 ${focusMode ? "opacity-40 blur-[1px] scale-95 grayscale" : "opacity-100"}`}>
              <h3 className={`text-[12px] font-bold uppercase tracking-widest mb-4 px-1 ${textColor}`}>{block.name}</h3>
              <div className="space-y-4">
                {block.exercises.map(be => {
                  const fullEx = EXERCISE_LIBRARY.find(e => e.id === be.exercise_id);
                  if (!fullEx) return null;
                  
                  const exerciseSets = currentSession?.exercises?.filter(log => log.exercise_id === be.exercise_id) || [];
                  const startIndex = currentSession?.exercises?.findIndex(log => log.exercise_id === be.exercise_id) ?? -1;

                  return (
                    <div key={be.exercise_id} onClick={() => focusMode && setFocusMode(false)} className="cursor-pointer">
                      <ExerciseCard 
                        exercise={fullEx} 
                        setLogs={exerciseSets}
                        onUpdateSet={(si, field, value) => updateSetLog(startIndex + si, field, value)}
                        targetRpe={(() => {
                            let rpe = (profile.periodization?.targetRpeBase || 7);
                            // Auto-Regulation Logic
                            if (gateCheck.sleep_quality === 'POOR') rpe -= 1;
                            if (!gateCheck.cns_ready) rpe -= 1;
                            if (rpe < 5) rpe = 5;
                            return rpe;
                        })()}
                        isOutdoor={isOutdoorMode}
                        blockNote={be.note}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        });
      })()}

      {focusMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
           <div className="w-full max-w-md bg-neutral-900 rounded-3xl border border-white/10 shadow-2xl p-4">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Aktueller Fokus</span>
                 <button onClick={() => setFocusMode(false)} aria-label="Fokus-Modus schließen" className="text-neutral-500 hover:text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                 </button>
              </div>
              
              {(() => {
                // Find first non-filled exercise
                const exercises = day.blocks.flatMap(b => b.exercises);
                const currentExId = exercises[activeIndex]?.exercise_id;
                const fullEx = EXERCISE_LIBRARY.find(e => e.id === currentExId);
                
                if (!fullEx) return <p className="text-white text-center">Session abgeschlossen!</p>;

                const exerciseSets = currentSession?.exercises?.filter(log => log.exercise_id === fullEx.id) || [];
                const startIndex = currentSession?.exercises?.findIndex(log => log.exercise_id === fullEx.id) ?? -1;

                return (
                  <div className="space-y-4">
                    <ExerciseCard 
                      exercise={fullEx} 
                      setLogs={exerciseSets}
                      onUpdateSet={(si, field, value) => updateSetLog(startIndex + si, field, value)}
                      isOutdoor={isOutdoorMode}
                    />
                    <div className="flex gap-2">
                       <button 
                          disabled={activeIndex === 0}
                          onClick={() => setActiveIndex(activeIndex - 1)}
                          className="flex-1 py-3 rounded-xl bg-white/5 text-white font-bold text-xs disabled:opacity-20"
                       >
                          ZURÜCK
                       </button>
                       <button 
                          onClick={() => {
                            if (activeIndex < exercises.length - 1) setActiveIndex(activeIndex + 1);
                            else setFocusMode(false);
                          }}
                          className="flex-1 py-3 rounded-xl bg-primary text-black font-bold text-xs"
                       >
                          {activeIndex < exercises.length - 1 ? "NÄCHSTE ÜBUNG" : "FERTIG"}
                       </button>
                    </div>
                  </div>
                );
              })()}
           </div>
        </div>
      )}
      
      {/* Footer Notes */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-white/5 z-40 flex justify-center">
         <div className="w-full max-w-[480px]">
            <textarea 
               value={currentSession?.notes || ""}
               onChange={(e) => setCurrentSession(prev => ({ ...prev, notes: e.target.value }))}
               placeholder="Session Notizen..."
               className="w-full bg-white/5 border border-white/5 rounded-xl p-3 text-xs text-white placeholder-neutral-700 outline-none resize-none mb-2"
               rows={1}
            />
            <button 
              onClick={() => setTrainingPhase("POST_WORKOUT")}
              className="w-full py-4 rounded-2xl bg-white text-black font-bold text-sm"
            >
              TRAINING ABSCHLIESSEN
            </button>
         </div>
      </div>
    </div>
  );
}
