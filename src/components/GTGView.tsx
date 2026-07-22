import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Zap, Info, Clock, Dumbbell } from 'lucide-react';
import { Timer } from './Timer';
import { useAppState } from '../context/useAppState';
import clsx from 'clsx';

interface GTGItem {
    completed: number;
    total: number;
    lastSet: string;
    target: string;
    cues: string;
    rpe: string;
}

export const GTGView: React.FC = () => {
    const { profile } = useAppState();
    
    // Load GTG state from LocalStorage or use fallback defaults
    const [gtgState, setGtgState] = useState<Record<string, GTGItem>>(() => {
        const stored = localStorage.getItem('atlas_gtg_state');
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* ignore */ }
        }
        return {
            fl: { completed: 2, total: 5, lastSet: '09:30', target: 'Half-Lay • 10-12s Hold', rpe: 'RPE 5-6', cues: 'Depression + Protraktion · Rippen tief' },
            planche: { completed: 1, total: 5, lastSet: '16:15', target: 'Adv Tuck • 11-13s Hold', rpe: 'RPE 5-6', cues: 'Max Protraktion · Hände eindrehen' },
            weightedDip: { completed: 0, total: 5, lastSet: '', target: 'Weighted Dips • 3-5 Reps', rpe: 'RPE 5-6', cues: 'PPT Lock · Voller Lockout am Top' },
            weightedPull: { completed: 0, total: 5, lastSet: '', target: 'Weighted Pull-Ups • 3-5 Reps', rpe: 'RPE 5-6', cues: 'Kinn über Stange · Deadhang am Boden' }
        };
    });

    const [activeTimer, setActiveTimer] = useState<string | null>(null);

    // Persist GTG state changes
    useEffect(() => {
        localStorage.setItem('atlas_gtg_state', JSON.stringify(gtgState));
    }, [gtgState]);

    const toggleSet = (key: string, index: number) => {
        const current = gtgState[key];
        if (!current) return;

        if (index < current.completed) {
            // Uncheck sets back to this index
            setGtgState(prev => ({
                ...prev,
                [key]: { ...current, completed: index }
            }));
        } else if (index === current.completed) {
            // Check next set
            setGtgState(prev => ({
                ...prev,
                [key]: { 
                    ...current, 
                    completed: current.completed + 1, 
                    lastSet: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                }
            }));
            setActiveTimer(key);
        }
    };

    const resetGtg = () => {
        if (window.confirm('Möchtest du alle GTG-Einheiten für heute zurücksetzen?')) {
            setGtgState(prev => {
                const next = { ...prev };
                Object.keys(next).forEach(k => {
                    next[k] = { ...next[k], completed: 0, lastSet: '' };
                });
                return next;
            });
            setActiveTimer(null);
        }
    };

    const itemsList = [
        { key: 'planche', label: 'Planche Hold', colorClass: 'text-primary border-primary/20 bg-primary/10' },
        { key: 'fl', label: 'Front Lever Hold', colorClass: 'text-blue-400 border-blue-500/20 bg-blue-500/10' },
        { key: 'weightedDip', label: 'Weighted Dips', colorClass: 'text-amber-500 border-amber-500/20 bg-amber-500/10' },
        { key: 'weightedPull', label: 'Weighted Pull-Ups', colorClass: 'text-purple-400 border-purple-500/20 bg-purple-500/10' }
    ];

    return (
        <div className="space-y-8 pb-24">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white flex items-center gap-2.5 uppercase tracking-tighter italic">
                        <Zap className="text-primary fill-primary animate-pulse" size={28} />
                        Grease the Groove
                    </h2>
                    <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest mt-1">
                        Häufiges, submaximales Krafttraining über den Tag verteilt.
                    </p>
                </div>
                <button 
                    onClick={resetGtg}
                    className="px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl bg-white/5 border border-white/15 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 transition-all active:scale-95"
                >
                    Reset Today
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {itemsList.map(({ key, label, colorClass }) => {
                    const item = gtgState[key];
                    if (!item) return null;

                    return (
                        <div key={key} className="bg-[#0C0C0C]/85 rounded-[24px] border border-white/5 overflow-hidden shadow-2xl relative flex flex-col justify-between">
                            <div className="p-5 border-b border-white/5 bg-black/40 flex justify-between items-start">
                                <div>
                                    <div className={clsx("px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest inline-block w-max mb-2", colorClass)}>
                                        {key.includes('weighted') ? 'STRENGTH' : 'SKILL'}
                                    </div>
                                    <h3 className="text-base font-black text-white uppercase italic tracking-tight">{label}</h3>
                                    <p className="text-[10px] text-neutral-400 font-bold uppercase mt-1 tracking-tight">
                                        {key === 'weightedPull' && profile?.pullUp1rmReduced 
                                            ? `Weighted Pull-Ups @ ${profile.pullUp1rmReduced} • 3-5 Reps` 
                                            : key === 'weightedDip' && profile?.dip1rmReduced 
                                                ? `Weighted Dips @ ${profile.dip1rmReduced} • 3-5 Reps` 
                                                : item.target}
                                    </p>
                                </div>
                                <Dumbbell size={16} className="text-neutral-700" />
                            </div>
                            
                            <div className="p-5 space-y-6">
                                <div className="flex justify-between items-center">
                                    <div className="text-3xl font-black text-white italic">
                                        {item.completed}<span className="text-neutral-600 text-lg">/{item.total}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[8px] text-neutral-600 uppercase font-black tracking-widest">Last Set</div>
                                        <div className="text-white font-mono text-xs font-bold">{item.lastSet || '--:--'}</div>
                                    </div>
                                </div>

                                <div className="flex justify-between gap-2">
                                    {Array.from({ length: item.total }).map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => toggleSet(key, i)}
                                            className={clsx(
                                                "h-11 flex-1 rounded-xl flex items-center justify-center transition-all",
                                                i < item.completed
                                                    ? "bg-primary text-black shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                                                    : "bg-white/5 text-neutral-600 hover:bg-white/10"
                                            )}
                                            aria-label={`Mark set ${i + 1} as completed`}
                                        >
                                            {i < item.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-3 bg-black/30 rounded-xl border border-white/5">
                                    <span className="text-[8px] text-neutral-600 uppercase font-black block mb-1">Cues</span>
                                    <p className="text-[10px] text-neutral-400 font-medium leading-relaxed italic">{item.cues}</p>
                                </div>

                                {activeTimer === key && (
                                    <div className="pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-2">
                                        <div className="flex items-center gap-1.5 justify-center text-[10px] text-neutral-500 font-black uppercase tracking-widest mb-2">
                                            <Clock size={11} className="text-primary" />
                                            <span>Rest Timer (Pausiere 15m+)</span>
                                        </div>
                                        <Timer defaultDuration={900} />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-primary/5 border border-primary/15 p-5 rounded-[24px] flex gap-4 items-start shadow-xl">
                <Info className="text-primary shrink-0 mt-0.5" size={18} />
                <div className="space-y-1.5">
                    <h4 className="font-black text-primary text-xs uppercase tracking-widest">GTG-Regeln für maximalen Übertrag</h4>
                    <ul className="text-[10px] text-neutral-400 font-bold uppercase tracking-tight list-disc list-inside space-y-1.5">
                        <li>Führe die Sätze über den Tag verteilt aus (z.B. alle 1–2 Stunden).</li>
                        <li>Gehe <span className="text-primary font-black">NIEMALS bis zum Muskelversagen</span>. Beende den Satz, wenn es sich noch leicht anfühlt.</li>
                        <li>Fokus auf maximale Körperspannung (PPT-Lock) und perfekte Form.</li>
                        <li>Regenerative Dosis: Bei Müdigkeit oder Gelenkzwicken sofort pausieren.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};
