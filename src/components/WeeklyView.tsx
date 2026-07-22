import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Scale, Coffee, Dumbbell, Activity, Moon } from 'lucide-react';
import { plans } from '../data/plans';
import type { PlanDay } from '../types';

interface WeeklyViewProps {
    selectedPlanId: string;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({ selectedPlanId }) => {
    const [currentWeek, setCurrentWeek] = useState(1);
    const plan = plans.find(p => p.id === selectedPlanId);

    // Helper to get day content from plan
    const getDayContent = (dayIndex: number): PlanDay | undefined => {
        if (!plan) return undefined;

        // Map 0 (Mon) - 6 (Sun) to plan days based on the new Optimized Plan IDs
        const schedule: { [key: number]: string } = {
            0: 'day-1-fl-push',      // Montag
            1: 'mini-session-tue',   // Dienstag
            2: 'mini-session-wed',   // Mittwoch
            3: 'day-2-planche-pull', // Donnerstag
            4: 'mini-session-fri',   // Freitag
            5: 'mini-session-sat',   // Samstag
            6: 'rest-day-sun',       // Sonntag
        };

        const dayId = schedule[dayIndex];
        return plan.days.find(d => d.id === dayId);
    };

    const weekDays = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

    const getDayIcon = (dayId: string | undefined) => {
        if (!dayId) return <Coffee size={16} />;
        if (dayId.includes('day-')) return <Dumbbell size={16} className="text-primary" />;
        if (dayId.includes('mini-session')) return <Activity size={16} className="text-blue-400" />;
        if (dayId.includes('rest')) return <Moon size={16} className="text-purple-400" />;
        return <Activity size={16} />;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Wochenplan</h2>
                    <p className="text-gray-400">Dein Cockpit für Woche {currentWeek}</p>
                </div>

                <div className="flex items-center gap-4 bg-surface p-2 rounded-xl border border-white/5">
                    <button
                        onClick={() => setCurrentWeek(Math.max(1, currentWeek - 1))}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-mono font-bold text-lg min-w-[100px] text-center">
                        KW {48 + currentWeek - 1}
                    </span>
                    <button
                        onClick={() => setCurrentWeek(currentWeek + 1)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Weekly Grid */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {weekDays.map((dayName, index) => {
                    const dayPlan = getDayContent(index);
                    const isRestDay = dayPlan?.id.includes('rest');
                    const isMainDay = dayPlan?.id.includes('day-');

                    return (
                        <div key={dayName} className={`flex flex-col gap-3 p-3 rounded-xl border min-h-[300px] transition-all ${isMainDay
                            ? 'bg-surface border-primary/20'
                            : isRestDay
                                ? 'bg-black/20 border-white/5 opacity-80'
                                : 'bg-surface/50 border-white/10'
                            }`}>
                            {/* Header & Weight Input */}
                            <div className="flex justify-between items-start border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2">
                                    {getDayIcon(dayPlan?.id)}
                                    <span className={`font-bold text-sm ${isMainDay ? 'text-white' : 'text-gray-400'}`}>
                                        {dayName}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded text-xs">
                                    <Scale size={12} className="text-gray-500" />
                                    <input
                                        type="number"
                                        placeholder="kg"
                                        className="w-8 bg-transparent outline-none text-right text-white placeholder:text-gray-600"
                                    />
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 flex flex-col gap-2">
                                {!dayPlan ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2">
                                        <Coffee size={24} />
                                        <span className="text-xs">Frei</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className={`text-xs font-bold uppercase tracking-wider mb-1 truncate ${isMainDay ? 'text-primary' : 'text-blue-400'
                                            }`}>
                                            {dayPlan.focus}
                                        </div>
                                        <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1 custom-scrollbar">
                                            {dayPlan.exercises.map((ex, i) => (
                                                <div key={i} className="bg-white/5 p-2 rounded text-xs hover:bg-white/10 transition-colors">
                                                    <div className="font-bold text-gray-200 truncate" title={ex.exerciseId}>
                                                        {ex.exerciseId}
                                                    </div>
                                                    <div className="flex justify-between text-gray-500 mt-1">
                                                        <span>{ex.sets} Sets</span>
                                                        <span>{ex.reps || ex.duration}</span>
                                                    </div>
                                                    {ex.note && (
                                                        <div className="text-[10px] text-gray-500 mt-1 italic truncate" title={ex.note}>
                                                            {ex.note}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
