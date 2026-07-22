import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Scale, Coffee, Dumbbell, Activity, Moon } from 'lucide-react';
import { useAppState } from '../context/useAppState';
import type { TrainingDay, BlockExercise } from '../context/AppTypes';

interface WeeklyViewProps {
    selectedPlanId: string;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({ selectedPlanId }) => {
    const { availablePlans } = useAppState();
    const [currentWeek, setCurrentWeek] = useState(1);
    const plan = availablePlans.find(p => p.id === selectedPlanId);

    const getDayIcon = (dayId: string | undefined) => {
        if (!dayId) return <Coffee size={16} />;
        const id = dayId.toLowerCase();
        if (id.includes('rest')) return <Moon size={16} className="text-purple-400" />;
        if (id.includes('mini')) return <Activity size={16} className="text-blue-400" />;
        return <Dumbbell size={16} className="text-primary" />;
    };

    // Helper to get day content from plan
    const getDayContent = (dayIndex: number): TrainingDay | undefined => {
        if (!plan) return undefined;

        // Logical mapping: Monday is index 0
        // We look for days in the plan that might match. 
        // For now, we'll just return the day at the index if it exists, 
        // or try to match based on the protocol.
        return plan.days[dayIndex];
    };

    const weekDays = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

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
                        title="Vorherige Woche"
                        aria-label="Vorherige Woche"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-mono font-bold text-lg min-w-[100px] text-center">
                        KW {48 + currentWeek - 1}
                    </span>
                    <button
                        onClick={() => setCurrentWeek(currentWeek + 1)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        title="Nächste Woche"
                        aria-label="Nächste Woche"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Weekly Grid */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {weekDays.map((dayName, index) => {
                    const dayPlan = getDayContent(index);
                    const isRestDay = dayPlan?.id.toLowerCase().includes('rest');
                    const isMainDay = dayPlan && !isRestDay && !dayPlan.id.toLowerCase().includes('mini');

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
                                        <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1 custom-scrollbar">
                                            {dayPlan.blocks.flatMap(b => b.exercises).map((ex: BlockExercise, i: number) => (
                                                <div key={i} className="bg-white/5 p-2 rounded text-xs hover:bg-white/10 transition-colors">
                                                    <div className="font-bold text-gray-200 truncate" title={ex.exercise_id}>
                                                        {ex.exercise_id}
                                                    </div>
                                                    <div className="flex justify-between text-gray-500 mt-1">
                                                        <span>{ex.sets} Sets</span>
                                                        <span>{ex.reps || ex.duration}</span>
                                                    </div>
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
