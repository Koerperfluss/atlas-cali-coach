import React, { useState } from 'react';
import { CheckCircle2, Circle, Zap } from 'lucide-react';
// import { exercises } from '../data/exercises';
import { Timer } from './Timer';
import clsx from 'clsx';

export const GTGView: React.FC = () => {
    // Mock GTG State (would be persisted in real app)
    const [gtgState, setGtgState] = useState({
        fl: { completed: 2, total: 5, lastSet: '09:30' },
        planche: { completed: 1, total: 5, lastSet: '16:15' }
    });

    const [activeTimer, setActiveTimer] = useState<string | null>(null);

    const toggleSet = (type: 'fl' | 'planche', index: number) => {
        // Logic to toggle set completion
        const current = gtgState[type];
        if (index < current.completed) {
            // Uncheck
            setGtgState({
                ...gtgState,
                [type]: { ...current, completed: index }
            });
        } else if (index === current.completed) {
            // Check next
            setGtgState({
                ...gtgState,
                [type]: { ...current, completed: current.completed + 1, lastSet: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
            });
            setActiveTimer(type);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Zap className="text-yellow-400 fill-yellow-400" />
                    Grease the Groove
                </h2>
                <p className="text-gray-400 mt-1">Daily submaximal skill practice. Frequency is key.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Front Lever GTG Card */}
                <div className="bg-surface rounded-xl border border-white/5 overflow-hidden">
                    <div className="p-6 border-b border-white/5 bg-black/20">
                        <h3 className="text-xl font-bold text-white">Front Lever</h3>
                        <p className="text-sm text-gray-400">Half-Lay • 10-12s Hold • RPE 5-6</p>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex justify-between items-center">
                            <div className="text-4xl font-bold text-primary">
                                {gtgState.fl.completed}<span className="text-gray-600 text-2xl">/{gtgState.fl.total}</span>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-500 uppercase font-bold">Last Set</div>
                                <div className="text-white font-mono">{gtgState.fl.lastSet || '--:--'}</div>
                            </div>
                        </div>

                        <div className="flex justify-between gap-2">
                            {Array.from({ length: gtgState.fl.total }).map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => toggleSet('fl', i)}
                                    className={clsx(
                                        "h-12 flex-1 rounded-lg flex items-center justify-center transition-all",
                                        i < gtgState.fl.completed
                                            ? "bg-primary text-white"
                                            : "bg-white/5 text-gray-600 hover:bg-white/10"
                                    )}
                                >
                                    {i < gtgState.fl.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                                </button>
                            ))}
                        </div>

                        {activeTimer === 'fl' && (
                            <div className="pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-2">
                                <p className="text-xs text-gray-500 mb-2 text-center">Rest Timer (Aim for 15min+)</p>
                                <Timer defaultDuration={900} />
                            </div>
                        )}
                    </div>
                </div>

                {/* Planche GTG Card */}
                <div className="bg-surface rounded-xl border border-white/5 overflow-hidden">
                    <div className="p-6 border-b border-white/5 bg-black/20">
                        <h3 className="text-xl font-bold text-white">Planche</h3>
                        <p className="text-sm text-gray-400">Adv Tuck • 11-13s Hold • RPE 5-6</p>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex justify-between items-center">
                            <div className="text-4xl font-bold text-accent">
                                {gtgState.planche.completed}<span className="text-gray-600 text-2xl">/{gtgState.planche.total}</span>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-500 uppercase font-bold">Last Set</div>
                                <div className="text-white font-mono">{gtgState.planche.lastSet || '--:--'}</div>
                            </div>
                        </div>

                        <div className="flex justify-between gap-2">
                            {Array.from({ length: gtgState.planche.total }).map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => toggleSet('planche', i)}
                                    className={clsx(
                                        "h-12 flex-1 rounded-lg flex items-center justify-center transition-all",
                                        i < gtgState.planche.completed
                                            ? "bg-accent text-white"
                                            : "bg-white/5 text-gray-600 hover:bg-white/10"
                                    )}
                                >
                                    {i < gtgState.planche.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                                </button>
                            ))}
                        </div>

                        {activeTimer === 'planche' && (
                            <div className="pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-2">
                                <p className="text-xs text-gray-500 mb-2 text-center">Rest Timer (Aim for 15min+)</p>
                                <Timer defaultDuration={900} />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex gap-3 items-start">
                <Info className="text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <h4 className="font-bold text-blue-400 text-sm">GTG Rules</h4>
                    <ul className="text-xs text-blue-200/80 list-disc list-inside space-y-1">
                        <li>Perform sets throughout the day (e.g., every 1-2 hours).</li>
                        <li>Never go to failure. Stop while it still feels "easy".</li>
                        <li>Focus on perfect technique and tension.</li>
                        <li>If you feel tired or sore, skip a set.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

import { Info } from 'lucide-react';
