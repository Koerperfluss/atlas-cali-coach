import React from "react";
import { useAppState } from "../context/useAppState";
import { Trophy, Star, Medal } from "lucide-react";
import { motion } from "framer-motion";

function SkillBar({ name, percent, detail }: { name: string; percent: number; detail: string }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-white">{name}</span>
        <span className="text-[10px] text-primary font-medium">{percent}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden atlas-progress-bg">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(percent, 2)}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full transition-all duration-500 atlas-progress-fill" 
        />
      </div>
      {detail && <p className="text-[10px] text-neutral-500 mt-0.5">{detail}</p>}
    </div>
  );
}

const PL_DATA = [
  {name:"Tuck Planche",next:"Advanced Tuck",band:"stark",ws:[2,5],sets:6,trigger:"Hold >5 Sek sauber beide Sessions",neg:"Tuck → Hände: ↓5s → ISO Tuck 5s → ablassen 5s",entry:"Handstand → abrollen in Tuck · Beine einknicken → Hüfte einschieben",cues:"Knie an Brust · Hüfte=Schulter · Protraktion · PPT zwingend"},
  {name:"Advanced Tuck",next:"Straddle",band:"mittel",ws:[3,6],sets:5,trigger:"Hold >6 Sek sauber beide Sessions + 5/5/5 6× tremorfrei",neg:"Adv Tuck → Pike: ↓5s → ISO tiefste saubere Pos 5s → ablassen 5s",entry:"Handstand → Knie halb öffnen beim Abrollen · Lean kontrollieren",cues:"Knie halb offen · Hüfte leicht tiefer · max Protraktion · PPT halten"},
  {name:"Straddle",next:"Half Lay",band:"leicht",ws:[3,7],sets:5,trigger:"Hold >8 Sek sauber + 5/5/5 ohne Band möglich",neg:"Straddle → Pike: ↓5s → ISO Straddle tiefste Pos 5s → ablassen 5s",entry:"Handstand → Beine seitlich öffnen beim Abrollen · Lean progressive",cues:"Beine weit · Entry via Pike/HS · Lean kontrollieren · kein Banana Back"},
  {name:"Half Lay",next:"Full Planche",band:"sehr leicht",ws:[2,6],sets:5,trigger:"Hold >8 Sek sauber · Full evaluieren",neg:"Half Lay → Pike: ↓5s → ISO 5s → ablassen 5s",entry:"Handstand → Beine halb strecken beim Abrollen",cues:"Beine halb gestreckt · max Körperspannung · Schulter über Hände"}
];

const FL_DATA = [
  {name:"Tuck FL",next:"Advanced Tuck FL",band:"stark",ws:[3,8],sets:6,trigger:"Hold >8 Sek sauber beide Sessions",neg:"Tuck → Dead Hang: ↓5s → ISO Tuck 5s → ablassen 5s",entry:"Inverted Hang → Tuck einknicken → Hüfte raus · Lat aktivieren",cues:"Knie an Brust · Stange zur Hüfte · Depression + leichte Protraktion"},
  {name:"Advanced Tuck FL",next:"Half Lever",band:"mittel",ws:[3,7],sets:5,trigger:"Hold >6 Sek sauber + 5/5/5 6× tremorfrei",neg:"Adv Tuck → Dead Hang: ↓5s → ISO Adv Tuck 5s → ablassen 5s",entry:"Inverted Hang → Knie halb öffnen · Hüfte kontrolliert absenken",cues:"Knie halb offen · Rücken gerade · Lat+Core+Glutes aktiv"},
  {name:"Half Lever",next:"Full FL",band:"leicht",ws:[2,6],sets:5,trigger:"Hold >6 Sek sauber beide Sessions + leichtes Band tremorfrei",neg:"Half Lay → Dead Hang: ↓5s → ISO Half Lay Winkel 5s → ablassen 5s",entry:"Inverted Hang → Beine halb strecken · Hüfte hoch halten",cues:"Beine halb gestreckt · Hüfte hoch · Lat fest · Kopf neutral"},
  {name:"Full FL",next:"+ Gewicht",band:"kein / sehr leicht",ws:[2,5],sets:5,trigger:"Hold >5 Sek · Zusatzgewicht oder Frequenz",neg:"Full → Dead Hang: ↓5s → ISO Half Lay 5s → ablassen 5s",entry:"Inverted Hang → Beine strecken · Körperlinie halten",cues:"Volle Linie · max Spannung · Hüfte auf Schulterhöhe"}
];

const PL_C = ["Tuck Planche","Advanced Tuck","Straddle","Half Lay","Full Planche"];
const FL_C = ["Tuck FL","Advanced Tuck FL","Half Lever","Full FL","+ Gewicht"];

function ProgressionAssessment() {
  const [plIdx, setPlIdx] = React.useState(1);
  const [flIdx, setFlIdx] = React.useState(2);

  const renderBlock = (d: any, chain: string[], label: string) => {
    const mid = Math.round((d.ws[0] + d.ws[1]) / 2);
    const sets = Math.ceil(60 / mid);
    
    return (
      <div className="border border-white/10 rounded-2xl overflow-hidden mb-4 bg-black/20">
        <div className="bg-white/5 p-3 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-primary/20 text-primary">{label}</span>
            <span className="font-bold text-white text-xs">{d.name}</span>
          </div>
          <span className="text-[10px] font-bold text-neutral-400 bg-black/40 px-2 py-1 rounded">Band: {d.band}</span>
        </div>
        <div className="p-3 space-y-3">
          <div className="flex flex-wrap gap-1.5 items-center">
            {chain.map((s, i) => (
              <React.Fragment key={s}>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${s === d.name ? 'bg-primary/20 border-primary text-primary' : s === d.next ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-neutral-900 border-white/5 text-neutral-500'}`}>
                  {s}
                </span>
                {i < chain.length - 1 && <span className="text-[8px] text-neutral-600">›</span>}
              </React.Fragment>
            ))}
          </div>
          
          <div className="space-y-2 text-[10px]">
            <div className="flex flex-col gap-0.5 pb-2 border-b border-white/5">
              <span className="font-bold text-neutral-400 uppercase tracking-wider text-[9px]">SSC Sweetspot</span>
              <span className="text-green-400 font-bold">{d.ws[0]}–{d.ws[1]} Sek/Hold <span className="text-neutral-500 font-medium">· {sets} Sets × {mid}s = ~60s Vol · Pause 2–3 min</span></span>
            </div>
            <div className="flex flex-col gap-0.5 pb-2 border-b border-white/5">
              <span className="font-bold text-neutral-400 uppercase tracking-wider text-[9px]">Entry</span>
              <span className="text-neutral-300">{d.entry}</span>
            </div>
            <div className="flex flex-col gap-0.5 pb-2 border-b border-white/5">
              <span className="font-bold text-neutral-400 uppercase tracking-wider text-[9px]">5/5/5 Negativ</span>
              <span className="text-neutral-300">{d.neg}</span>
            </div>
            <div className="flex flex-col gap-0.5 pb-2 border-b border-white/5">
              <span className="font-bold text-neutral-400 uppercase tracking-wider text-[9px]">Cues</span>
              <span className="text-neutral-300">{d.cues}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-bold text-neutral-400 uppercase tracking-wider text-[9px]">Progressions-Trigger</span>
              <span className="text-green-400 font-bold">{d.trigger}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl p-4 mb-3 bg-surface">
      <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-3">SSC Sweetspot Assessment</h3>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-[9px] font-bold text-neutral-500 uppercase mb-1">Planche Position</label>
          <select title="Planche Position" value={plIdx} onChange={(e) => setPlIdx(Number(e.target.value))} className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white font-medium outline-none">
            {PL_DATA.map((d, i) => <option key={i} value={i}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[9px] font-bold text-neutral-500 uppercase mb-1">Front Lever Position</label>
          <select title="Front Lever Position" value={flIdx} onChange={(e) => setFlIdx(Number(e.target.value))} className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white font-medium outline-none">
            {FL_DATA.map((d, i) => <option key={i} value={i}>{d.name}</option>)}
          </select>
        </div>
      </div>
      {renderBlock(PL_DATA[plIdx], PL_C, "Planche")}
      {renderBlock(FL_DATA[flIdx], FL_C, "Front Lever")}
    </div>
  );
}

function ProfileField({ label, value, onChange, suffix, readonly }: {
  label: string; value: string; 
  // eslint-disable-next-line no-unused-vars
  onChange?: (newValue: string) => void; 
  suffix?: string; readonly?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 atlas-border-subtle">
      <span className="text-xs text-neutral-500">{label}</span>
      <div className="flex items-center gap-1">
        {readonly ? (
          <span className="text-xs text-white font-medium">{value}</span>
        ) : (
          <input type="text" value={value} onChange={(e) => onChange?.(e.target.value)} title={label} placeholder={label} className="inline-edit text-right text-xs font-medium w-24" />
        )}
        {suffix && <span className="text-[10px] text-neutral-600">{suffix}</span>}
      </div>
    </div>
  );
}

export function ProfilTab() {
  const { profile, setProfile, bodyWeight, setBodyWeight, setApiKey, advanceWeek } = useAppState();
  const update = (field: string, value: any) => { setProfile({ ...profile, [field]: value }); };
  const updateSkill = (index: number, field: string, value: any) => {
    const newSkills = [...profile.skills];
    newSkills[index] = { ...newSkills[index], [field]: value };
    setProfile({ ...profile, skills: newSkills });
  };

  const nextLevelXp = profile.level * 1000;
  const xpProgress = Math.min((profile.xp / nextLevelXp) * 100, 100);

  return (
    <div className="px-4 pt-4 pb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            Profil
            {profile.title && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary">{profile.title}</span>}
          </h1>
          <p className="text-[11px] text-neutral-500">Athleten-Daten & Status</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-bold text-primary flex items-center gap-1 justify-end">
              <Star size={14} fill="currentColor" /> Lv. {profile.level}
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-orange-400/5 border border-primary/20 flex items-center justify-center">
            <span className="text-lg font-bold text-primary">{profile.name.charAt(0)}</span>
          </div>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-surface border border-white/5 rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-primary/50"></div>
          <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold mb-1">Gewicht</div>
          <div className="text-xl font-black text-white leading-tight tracking-tight">{bodyWeight} kg</div>
          <div className="text-[9px] text-primary mt-1 font-bold">1,86m | BMI: {(parseFloat(bodyWeight) / (1.86*1.86)).toFixed(1)}</div>
        </div>
        <div className="bg-surface border border-white/5 rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-blue-500/50"></div>
          <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold mb-1">Skill Fokus</div>
          <div className="text-xl font-black text-white leading-tight tracking-tight">{profile.skills[0]?.name || "Front Lever"}</div>
          <div className="text-[9px] text-blue-400 mt-1 font-bold">{profile.skills[0]?.detail || "2s Hold"}</div>
        </div>
      </div>

      {/* XP Bar Progress */}
      <div className="mb-6 bg-black/20 p-3 rounded-xl border border-white/5">
        <div className="flex justify-between items-end mb-1">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Erfahrung</span>
          <span className="text-[10px] text-primary font-bold">{profile.xp} / {nextLevelXp} XP</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden bg-neutral-800">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-primary to-orange-400 atlas-xp-fill" 
          />
        </div>
      </div>

      {/* Achievements Section */}
      {profile.achievements && profile.achievements.length > 0 && (
        <div className="rounded-xl p-4 mb-3 bg-surface">
          <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-3 flex items-center gap-1">
            <Trophy size={12} /> Achievements
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.achievements.map((ach) => (
              <span key={ach} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[10px] text-neutral-300 font-medium flex items-center gap-1">
                <Medal size={10} className="text-primary" /> {ach.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl p-4 mb-3 bg-surface">
        <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Persönliche Daten</h3>
        <ProfileField label="Name" value={profile.name} onChange={(v) => update("name", v)} />
        <ProfileField label="Körpergewicht" value={bodyWeight} onChange={setBodyWeight} suffix="kg" />
        <ProfileField label="Trainingserfahrung" value={profile.experience} onChange={(v) => update("experience", v)} suffix="Jahre" />
        <ProfileField label="Trainingsfrequenz" value={profile.frequency} onChange={(v) => update("frequency", v)} />
      </div>

      <div className="rounded-xl p-4 mb-3 bg-surface">
        <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-3">Skill Levels</h3>
        {profile.skills.map((skill, i) => (
          <div key={skill.name}>
            <SkillBar name={skill.name} percent={skill.percent} detail={skill.detail} />
            <div className="flex gap-2 mb-3">
              <div className="flex items-center gap-1">
                <span className="text-[9px] text-neutral-600">%:</span>
                <input type="number" min="0" max="100" value={skill.percent}
                  title="Skill Fortschritt in Prozent"
                  onChange={(e) => updateSkill(i, "percent", parseInt(e.target.value) || 0)} className="inline-edit w-10 text-[11px]" />
              </div>
              <div className="flex items-center gap-1 flex-1">
                <span className="text-[9px] text-neutral-600">Detail:</span>
                <input type="text" value={skill.detail} onChange={(e) => updateSkill(i, "detail", e.target.value)}
                  title="Skill Details"
                  className="inline-edit text-[11px] text-left flex-1" placeholder="z.B. 5s hold" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl p-4 mb-3 bg-surface">
        <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Gesundheitsstatus</h3>
        <div className="flex items-center justify-between py-2.5 atlas-border-subtle">
          <span className="text-xs text-neutral-500">QL Status</span>
          <div className="flex items-center gap-1">
            <input type="text" value={profile.qlStatus} title="QL Schmerzlevel" onChange={(e) => update("qlStatus", e.target.value)} className="inline-edit w-8 text-xs font-medium" />
            <span className="text-[10px] text-neutral-600">/10</span>
          </div>
        </div>
        <div className="flex items-center justify-between py-2.5 atlas-border-subtle">
          <span className="text-xs text-neutral-500">Psoas</span>
          <input type="text" value={profile.psoasStatus} title="Psoas Status" onChange={(e) => update("psoasStatus", e.target.value)}
            className="inline-edit text-right text-xs font-medium w-28" />
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-xs text-neutral-500">Gate-Check</span>
          <button onClick={() => update("gateCheck", !profile.gateCheck)}
            className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${profile.gateCheck ? "atlas-gate-active" : "atlas-gate-inactive"}`}>
            {profile.gateCheck ? "Aktiv" : "Inaktiv"}
          </button>
        </div>
      </div>

      <div className="rounded-xl p-4 mb-3 bg-surface">
        <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">1RM / Maximalwerte</h3>
        <div className="py-2.5 atlas-border-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-500">Pull-Up</span>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-neutral-600">+</span>
              <input type="text" value={profile.pullUp1rmReduced} title="Pull-Up 1RM reduziert" onChange={(e) => update("pullUp1rmReduced", e.target.value)}
                className="inline-edit w-10 text-xs font-medium" />
              <span className="text-[10px] text-neutral-600">kg</span>
            </div>
          </div>
          <p className="text-[9px] text-neutral-600 mt-0.5">Reduziert von +{profile.pullUp1rm}kg</p>
        </div>
        <div className="py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-500">Dip</span>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-neutral-600">+</span>
              <input type="text" value={profile.dip1rmReduced} title="Dip 1RM reduziert" onChange={(e) => update("dip1rmReduced", e.target.value)}
                className="inline-edit w-10 text-xs font-medium" />
              <span className="text-[10px] text-neutral-600">kg</span>
            </div>
          </div>
          <p className="text-[9px] text-neutral-600 mt-0.5">Reduziert von +{profile.dip1rm}kg</p>
        </div>
      </div>

      <div className="rounded-xl p-4 mb-3 bg-surface">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Periodisierung</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/20 text-primary">Woche {profile.periodization.currentWeek}</span>
          </div>
        </div>
        <ProfileField label="Phase" value={profile.periodization.currentPhase} readonly />
        <ProfileField label="Ziel-RPE" value={`Ø ${profile.periodization.targetRpeBase}`} readonly />
        <ProfileField label="Status" value={profile.periodization.isDeload ? "DELOAD" : "TRAINING"} readonly />
        
        <button 
          onClick={() => {
            if (window.confirm("Bist du sicher, dass du die nächste Woche des Zyklus starten möchtest?")) {
              advanceWeek();
            }
          }}
          className="w-full mt-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-white border border-white/5 transition-all flex items-center justify-center gap-2"
        >
          Nächste Woche starten
        </button>
      </div>

      <ProgressionAssessment />

      <button onClick={() => setApiKey("")}
        className="w-full py-2.5 rounded-xl text-xs font-medium text-neutral-500 hover:text-red-400 transition-colors mt-4 bg-surface">
        API-Key trennen
      </button>
    </div>
  );
}
