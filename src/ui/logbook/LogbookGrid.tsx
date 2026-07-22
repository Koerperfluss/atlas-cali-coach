import React from 'react';
import { ExerciseInput } from './ExerciseInput';
import { SessionSummary } from './SessionSummary';
import { useLogbook } from './LogbookContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, BrainCircuit, Activity } from 'lucide-react';
import clsx from 'clsx';

interface LogbookGridProps {
    plan: any;
    activeDayId: string | null;
    setActiveDayId: (id: string | null) => void;
    activeExerciseIndex: number | null;
    setActiveExerciseIndex: (idx: number | null) => void;
    exercisePain: Record<string, number>;
    sessionSummary: any;
    setSessionSummary: React.Dispatch<React.SetStateAction<any>>;
    onAnalyze: () => void;
    onFinish: () => void;
    isAtlasLoading: boolean;
    atlasAnalysis: any;
    exercisesMap: Record<string, any>;
}

export const LogbookGrid: React.FC<LogbookGridProps> = ({
    plan,
    activeDayId,
    setActiveDayId,
    activeExerciseIndex,
    setActiveExerciseIndex,
    exercisePain,
    sessionSummary,
    setSessionSummary,
    onAnalyze,
    onFinish,
    isAtlasLoading,
    atlasAnalysis,
    exercisesMap
}) => {
    const { state } = useLogbook();
    const activeDay = activeDayId ? plan.days.find((d: any) => d.id === activeDayId) : null;

    if (!activeDay) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                {plan.days.map((day: any) => (
                    <button
                        key={day.id}
                        onClick={() => setActiveDayId(day.id)}
                        className="group relative overflow-hidden p-8 rounded-[32px] border border-white/5 bg-zinc-900/50 hover:border-primary/40 transition-all text-left shadow-2xl"
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-100 transition-opacity">
                            <Activity size={24} className="text-primary animate-pulse" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter group-hover:text-primary transition-colors">
                                {day.name}
                            </h3>
                            <div className="flex gap-4">
                                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{day.exercises.length} Exercises</span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 max-w-5xl mx-auto animate-in fade-in duration-500">
            <button
                onClick={() => setActiveDayId(null)}
                className="group text-[10px] text-zinc-500 hover:text-white font-black uppercase tracking-widest flex items-center gap-2 transition-colors mb-4"
            >
                <span className="text-primary group-hover:-translate-x-1 transition-transform">←</span> Return to Base
            </button>

            <div className="bg-zinc-950 rounded-[40px] border border-white/5 overflow-hidden shadow-2xl relative">
                <div className="p-10 border-b border-white/5 bg-black/40 flex justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-5"><BrainCircuit size={120} /></div>
                    <div className="relative z-10">
                        <span className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mb-2 block">Active Session</span>
                        <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">{activeDay.name}</h3>
                    </div>
                </div>

                <div className="divide-y divide-white/5 p-8 space-y-4">
                    {activeDay.exercises.map((dayExercise: any, exerciseIdx: number) => {
                        return (
                            <ExerciseInput
                                key={exerciseIdx}
                                dayExercise={dayExercise}
                                exerciseDef={exercisesMap[dayExercise.exerciseId]}
                                globalIdx={exerciseIdx}
                                isActive={activeExerciseIndex === exerciseIdx}
                                onClick={() => setActiveExerciseIndex(activeExerciseIndex === exerciseIdx ? null : exerciseIdx)}
                                currentPain={exercisePain[dayExercise.exerciseId] || 0}
                            />
                        );
                    })}
                </div>

                <AnimatePresence>
                    {state.latestAlert && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className={clsx(
                                "p-8 border-y overflow-hidden",
                                state.latestAlert.status === 'STOP' ? "bg-red-500/10 border-red-500/20" : "bg-amber-500/10 border-amber-500/20"
                            )}
                        >
                            <div className="flex items-start gap-6">
                                <div className={clsx(
                                    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                                    state.latestAlert.status === 'STOP' ? "bg-red-500 text-white" : "bg-amber-500 text-black"
                                )}>
                                    <AlertCircle size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h5 className={clsx(
                                        "font-black text-xs uppercase tracking-[0.2em]",
                                        state.latestAlert.status === 'STOP' ? "text-red-500" : "text-amber-500"
                                    )}>
                                        {state.latestAlert.status === 'STOP' ? 'Neural Kill-Switch' : 'System Warning'}
                                    </h5>
                                    <p className="text-lg text-white font-black italic uppercase tracking-tighter leading-tight">
                                        {state.latestAlert.message}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {atlasAnalysis && (
                    <div className="p-8 bg-zinc-900 border-y border-white/5">
                         <div className="flex items-center gap-3 mb-6">
                            <BrainCircuit size={20} className="text-primary" />
                            <h5 className="text-primary font-black text-xs uppercase tracking-[0.3em] italic">Atlas CoT Intelligence</h5>
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                            {atlasAnalysis.steps.map((step: any, i: number) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex gap-6 items-start group"
                                >
                                    <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[10px] font-black text-zinc-600 group-hover:border-primary group-hover:text-primary transition-all shrink-0">
                                        0{step.step}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">{step.title}</div>
                                        <div className="text-sm text-zinc-300 italic">{step.content}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                <SessionSummary 
                    summary={sessionSummary}
                    setSummary={setSessionSummary}
                    onAnalyze={onAnalyze}
                    onFinish={onFinish}
                    isLoading={isAtlasLoading}
                    analysis={atlasAnalysis?.finalInstruction}
                />
            </div>
        </div>
    );
};
