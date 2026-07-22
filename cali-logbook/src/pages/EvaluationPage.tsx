import { useState } from "react";
import { useAppState } from "../context/useAppState";
import { 
  ChevronLeft, 
  Dumbbell, 
  Activity, 
  ShieldCheck, 
  Video,
  CheckCircle2,
  BrainCircuit,
  Zap
} from "lucide-react";

export function EvaluationPage({ onBack }: { onBack: () => void }) {
  const { profile, setProfile, addSession, addChatMessage } = useAppState();
  const [data, setData] = useState({
    bodyweight: String(profile.bodyweight_kg),
    height: "170",
    level: profile.experience === "Fortgeschritten" ? "intermediate" : "beginner",
    planche_hold: "0",
    front_lever_hold: "0",
    weighted_dips_5rm: "+0",
    weighted_pullups_5rm: "+0",
    ql_pain: "1",
    glute_bridge_60s: true
  });

  const saveAndFinish = () => {
    // Update profile
    setProfile({
      ...profile,
      bodyweight_kg: Number(data.bodyweight),
      experience: data.level === "beginner" ? "Anfänger" : data.level === "intermediate" ? "Fortgeschritten" : "Profi",
      qlStatus: `${data.ql_pain}/10`,
      pullUp1rm: data.weighted_pullups_5rm,
      dip1rm: data.weighted_dips_5rm
    });

    // Add session
    addSession({
      id: crypto.randomUUID(),
      training_day_id: "BASELINE-TEST",
      day_id: "BASELINE-TEST",
      date: new Date().toISOString(),
      bodyweight_at_session: data.bodyweight,
      gate_check: { fit: true, ql_free: Number(data.ql_pain) < 5, tape_ok: true },
      exercises: [],
      notes: `Vollständige Baseline-Evaluation durchgeführt. Level: ${data.level}`,
      duration_seconds: 2400,
      total_tut: 0,
      avg_rpe: 9,
      xp_earned: 750,
      ai_feedback: "Hervorragende Arbeit beim Assessment! Deine neuen Werte wurden synchronisiert und dein Trainingsplan wird entsprechend angepasst.",
      uploads: []
    });

    addChatMessage({
      id: Date.now().toString(),
      role: "coach",
      text: `Super, ich habe deine Baseline-Daten erhalten! Du startest mit ${data.bodyweight}kg auf Level "${data.level === 'intermediate' ? 'Fortgeschritten' : data.level === 'pro' ? 'Profi' : 'Anfänger'}". Ich habe deine Kraft-Werte analysiert und werde die nächsten Trainingseinheiten darauf abstimmen. Möchtest du direkt mit der Video-Analyse deiner Planche starten?`,
      timestamp: Date.now()
    });

    onBack();
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24 font-sans">
      {/* Header */}
      <div className="px-6 pt-8 pb-4 flex items-center gap-4">
        <button onClick={onBack} title="Zurück" className="p-2 -ml-2 text-neutral-400 hover:text-white transition-colors">
          <ChevronLeft size={24} />
        </button>
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Biometric Scan</span>
      </div>

      <div className="px-6 max-w-md mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-tight">
            Baseline <span className="text-primary">Evaluation</span>
          </h1>
          <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest mt-1">
            „DAS WIE“: Alle Tests bis zum Formverlust. Keine Kompensation!
          </p>
        </header>

        <div className="space-y-8">
          {/* Section 1: Biometrics & Holds */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity size={14} className="text-neutral-500" />
              <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">1. Körpergewicht & Max Holds</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-neutral-900 border border-white/5 p-4 rounded-[32px] focus-within:border-primary/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1 leading-none">Gewicht (kg)</label>
                <input 
                  type="number" 
                  value={data.bodyweight} 
                  onChange={e => setData({...data, bodyweight: e.target.value})}
                  className="bg-transparent text-xl font-black text-white w-full outline-none mt-1"
                  placeholder="68"
                />
              </div>
              <div className="bg-neutral-900 border border-white/5 p-4 rounded-[32px] focus-within:border-primary/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1 leading-none">Größe (cm)</label>
                <input 
                  type="number" 
                  value={data.height} 
                  onChange={e => setData({...data, height: e.target.value})}
                  className="bg-transparent text-xl font-black text-white w-full outline-none mt-1"
                  placeholder="170"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-neutral-900 border border-white/5 p-4 rounded-[32px] focus-within:border-primary/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1 leading-none">Straddle Planche</label>
                <input 
                  type="number" 
                  value={data.planche_hold} 
                  onChange={e => setData({...data, planche_hold: e.target.value})}
                  className="bg-transparent text-xl font-black text-white w-full outline-none mt-1"
                  placeholder="0"
                />
              </div>
              <div className="bg-neutral-900 border border-white/5 p-4 rounded-[32px] focus-within:border-primary/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1 leading-none">Half-Lay FL</label>
                <input 
                  type="number" 
                  value={data.front_lever_hold} 
                  onChange={e => setData({...data, front_lever_hold: e.target.value})}
                  className="bg-transparent text-xl font-black text-white w-full outline-none mt-1"
                  placeholder="0"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Strength Benchmarks */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Dumbbell size={14} className="text-neutral-500" />
              <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">2. Strength Benchmarks (5RM kg)</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-neutral-900 border border-white/5 p-5 rounded-[32px] focus-within:border-blue-500/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1">Weighted Dips</label>
                <input 
                  type="text" 
                  value={data.weighted_dips_5rm} 
                  onChange={e => setData({...data, weighted_dips_5rm: e.target.value})}
                  className="bg-transparent text-2xl font-black text-blue-400 w-full outline-none mt-1"
                  placeholder="+0"
                />
              </div>
              <div className="bg-neutral-900 border border-white/5 p-5 rounded-[32px] focus-within:border-blue-500/30 transition-colors">
                <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1">Weighted Pull-ups</label>
                <input 
                  type="text" 
                  value={data.weighted_pullups_5rm} 
                  onChange={e => setData({...data, weighted_pullups_5rm: e.target.value})}
                  className="bg-transparent text-2xl font-black text-blue-400 w-full outline-none mt-1"
                  placeholder="+0"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Physio Check */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={14} className="text-neutral-500" />
              <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">3. Physio Gate-Checks</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-neutral-900 border border-white/5 p-5 rounded-[32px] flex items-center justify-between">
                <div className="flex-1">
                  <label className="block text-[8px] text-neutral-600 font-black uppercase mb-1">QL Pain Level (1-10)</label>
                  <input 
                    type="range" 
                    min="1" max="10" 
                    value={data.ql_pain} 
                    title="Schmerzlevel"
                    onChange={e => setData({...data, ql_pain: e.target.value})}
                    className="w-full accent-primary h-2 bg-black/40 rounded-full appearance-none cursor-pointer mt-4"
                  />
                </div>
                <div className="ml-6 text-3xl font-black text-primary italic">{data.ql_pain}</div>
              </div>
              
              <button 
                onClick={() => setData({...data, glute_bridge_60s: !data.glute_bridge_60s})}
                className={`w-full p-5 rounded-[32px] border flex items-center justify-between transition-all ${data.glute_bridge_60s ? "bg-green-500/10 border-green-500/30" : "bg-neutral-900 border-white/5"}`}
              >
                <span className="text-xs font-bold text-white uppercase tracking-tight">Glute Bridge Hold (60s)</span>
                <div className={`w-8 h-8 rounded-2xl flex items-center justify-center transition-all ${data.glute_bridge_60s ? "bg-green-500 text-black" : "bg-black/40 text-neutral-700"}`}>
                  <CheckCircle2 size={18} strokeWidth={3} />
                </div>
              </button>
            </div>
          </section>

          {/* Section 4: Level & Video (Dynamic Scan) */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <BrainCircuit size={14} className="text-neutral-500" />
              <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">4. AI Video Scan & Level</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {['beginner', 'intermediate', 'pro'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setData({...data, level: lvl})}
                  className={`py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all border ${data.level === lvl ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-neutral-900 text-neutral-500 border-white/5'}`}
                >
                  {lvl === 'beginner' ? 'Anfänger' : lvl === 'intermediate' ? 'Fortgeschritten' : 'Elite'}
                </button>
              ))}
            </div>

            <div className="bg-neutral-900 border border-white/5 rounded-[40px] p-8 flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden group">
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-[24px] bg-white/5 border border-white/10 flex items-center justify-center relative z-10 shadow-inner">
                <Video size={28} className="text-primary" />
              </div>
              <div className="relative z-10">
                <p className="text-xs font-black uppercase tracking-[0.2em]">Video-Analyse hinzufügen</p>
                <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest mt-1">Lade einen Satz hoch für KI-Technikcheck</p>
              </div>
              <button title="Video hochladen" className="absolute inset-0 w-full h-full cursor-pointer opacity-0" />
            </div>
          </section>

          <button 
            onClick={saveAndFinish}
            className="w-full py-5 rounded-[32px] bg-primary text-black font-black text-xs uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(245,158,11,0.3)] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            Testwerte Speichern & Beenden
            <Zap size={16} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}
