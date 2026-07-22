import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, TrendingUp, Activity, Calendar } from 'lucide-react';

export const StatusCheck: React.FC = () => {
    const [week, setWeek] = useState(2);
    const [evaluations, setEvaluations] = useState<{ [key: string]: string | null }>({
        fl: null,
        planche: null,
        dips: null,
        pullups: null
    });

    // Targets based on Sascha's Optimized Plan (logbook.md)
    const targets = {
        1: { fl: '3x4-5s', planche: '3x5-6s', dips: '+45kg (4x5)', pullups: '+42kg (5x5)' },
        2: { fl: '3x4-5s', planche: '3x5-6s', dips: '+45kg (4x5)', pullups: '+42kg (5x5)' },
        3: { fl: '3x5-6s', planche: '3x6-7s', dips: '+48kg (4x4)', pullups: '+45kg (5x5)' },
        4: { fl: '3x5-6s', planche: '3x6-7s', dips: '+48kg (4x4)', pullups: '+45kg (5x5)' },
    };

    const currentTargets = targets[week as keyof typeof targets] || targets[2];

    const handleEval = (key: string, value: 'yes' | 'no') => {
        setEvaluations(prev => ({ ...prev, [key]: value }));
    };

    const getFeedback = () => {
        const total = Object.keys(evaluations).length;
        const answered = Object.values(evaluations).filter(v => v !== null).length;
        const noCount = Object.values(evaluations).filter(v => v === 'no').length;

        if (answered < total) return null;

        if (noCount === 0) {
            return {
                type: 'success',
                title: 'Perfekter Progress!',
                message: 'Du bist bereit für die nächste Stufe. Die Intensität wird nächste Woche erhöht.',
                color: 'text-green-400',
                bg: 'bg-green-500/10',
                border: 'border-green-500/20'
            };
        }
        return {
            type: 'warning',
            title: 'Anpassung empfohlen',
            message: `${noCount} Übung(en) waren am Limit. Wir empfehlen, die aktuellen Werte für eine weitere Woche zu halten.`,
            color: 'text-orange-400',
            bg: 'bg-orange-500/10',
            border: 'border-orange-500/20'
        };
    };

    const feedback = getFeedback();

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                        Status Check
                    </h2>
                    <p className="text-gray-400 mt-2 flex items-center gap-2">
                        <Activity size={16} className="text-primary" />
                        Evaluiere deinen Fortschritt für den Meso-Zyklus
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
                    <div className="px-3 py-1.5 rounded-lg bg-black/40 text-gray-400 text-sm font-medium flex items-center gap-2">
                        <Calendar size={14} />
                        Woche
                    </div>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4].map(w => (
                            <button
                                key={w}
                                onClick={() => {
                                    setWeek(w);
                                    setEvaluations({ fl: null, planche: null, dips: null, pullups: null });
                                }}
                                className={`w-8 h-8 rounded-lg text-sm font-bold transition-all flex items-center justify-center ${week === w
                                        ? 'bg-primary text-white shadow-lg shadow-primary/25 scale-105'
                                        : 'text-gray-500 hover:bg-white/10 hover:text-white'
                                    }`}
                            >
                                {w}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Card */}
            <div className="bg-[#1a1b1e]/80 backdrop-blur-xl rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <TrendingUp className="text-primary" size={20} />
                                Zielwerte Woche {week}
                            </h3>
                            <p className="text-gray-500 text-sm mt-1">Sind diese Werte sauber machbar?</p>
                        </div>
                        <div className="text-xs font-mono text-gray-600 bg-black/30 px-3 py-1 rounded-full border border-white/5">
                            ID: OPT-EV-B
                        </div>
                    </div>

                    <div className="grid gap-4">
                        {[
                            { id: 'fl', label: 'Front Lever Hold', val: currentTargets.fl, color: 'text-blue-400' },
                            { id: 'planche', label: 'Planche Hold', val: currentTargets.planche, color: 'text-purple-400' },
                            { id: 'dips', label: 'Ring Dips', val: currentTargets.dips, color: 'text-orange-400' },
                            { id: 'pullups', label: 'Weighted Pullups', val: currentTargets.pullups, color: 'text-emerald-400' }
                        ].map((item) => (
                            <div key={item.id} className="group relative overflow-hidden bg-black/20 hover:bg-black/30 border border-white/5 hover:border-white/10 rounded-2xl p-4 transition-all duration-300">
                                <div className="flex items-center justify-between relative z-10">
                                    <div className="flex-1">
                                        <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${item.color} opacity-80`}>
                                            {item.label}
                                        </div>
                                        <div className="text-2xl font-mono font-bold text-white tracking-tight">
                                            {item.val}
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleEval(item.id, 'no')}
                                            className={`group/btn relative p-3 rounded-xl transition-all duration-300 ${evaluations[item.id] === 'no'
                                                    ? 'bg-red-500/20 text-red-400 ring-1 ring-red-500/50'
                                                    : 'bg-white/5 text-gray-600 hover:bg-red-500/10 hover:text-red-400'
                                                }`}
                                        >
                                            <XCircle size={24} strokeWidth={1.5} />
                                            <span className="sr-only">Nicht machbar</span>
                                        </button>
                                        <button
                                            onClick={() => handleEval(item.id, 'yes')}
                                            className={`group/btn relative p-3 rounded-xl transition-all duration-300 ${evaluations[item.id] === 'yes'
                                                    ? 'bg-green-500/20 text-green-400 ring-1 ring-green-500/50'
                                                    : 'bg-white/5 text-gray-600 hover:bg-green-500/10 hover:text-green-400'
                                                }`}
                                        >
                                            <CheckCircle2 size={24} strokeWidth={1.5} />
                                            <span className="sr-only">Machbar</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Background Gradient on Hover */}
                                <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 bg-gradient-to-r ${item.color.replace('text-', 'from-')} to-transparent`} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Feedback Section */}
                {feedback && (
                    <div className={`border-t ${feedback.border} ${feedback.bg} p-8 animate-in slide-in-from-bottom-2`}>
                        <div className="flex gap-4">
                            <div className={`p-3 rounded-xl bg-white/5 h-fit ${feedback.color}`}>
                                {feedback.type === 'success' ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
                            </div>
                            <div>
                                <h4 className={`text-lg font-bold ${feedback.color} mb-1`}>
                                    {feedback.title}
                                </h4>
                                <p className="text-gray-300 leading-relaxed">
                                    {feedback.message}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
