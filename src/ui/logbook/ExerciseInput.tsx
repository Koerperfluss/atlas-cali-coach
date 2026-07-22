import React, { useState } from 'react';
import { ChevronDown, Info, AlertTriangle, CheckCircle2, Circle, Video } from 'lucide-react';
import clsx from 'clsx';
import { useLogbook } from './LogbookContext';

interface ExerciseInputProps {
    dayExercise: any;
    exerciseDef: any;
    globalIdx: number;
    isActive: boolean;
    onClick: () => void;
    currentPain: number;
}

export const ExerciseInput: React.FC<ExerciseInputProps> = ({
    dayExercise, exerciseDef, globalIdx, isActive, onClick,
    currentPain
}) => {
    const { state, updateSet, toggleSetComplete } = useLogbook();
    const [visionActive, setVisionActive] = useState(false);
    
    const isSkill = exerciseDef?.type === 'ISOMETRIC' || exerciseDef?.type === 'ECCENTRIC';
    const leverMod = currentPain >= 4 ? `Reduce leverage/range for ${exerciseDef?.name || ''}` : null;
    const exerciseName = exerciseDef?.name || dayExercise.exercise_id;

    const currentSets = state.workoutData[globalIdx] || [];

    return (
        <div className={clsx("rounded-xl border overflow-hidden transition-all duration-300",
            isActive ? "bg-white/10 border-primary/40 shadow-[0_0_20px_rgba(245,158,11,0.1)]" : "bg-white/5 border-white/5 hover:border-white/20")}>
            <button onClick={onClick} className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors group">
                <div className="flex items-center gap-4">
                    <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs transition-colors",
                        isActive ? "bg-primary text-black" : "bg-white/10 text-gray-400 group-hover:text-white")}>
                        {globalIdx + 1}
                    </div>
                    <div className="text-left">
                        <div className="font-black text-white uppercase tracking-tighter italic">
                            {exerciseName}
                        </div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex gap-2">
                            <span>{dayExercise.sets || exerciseDef?.default_sets} Sets</span>
                            <span className="opacity-30">•</span>
                            <span>{dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold} Reps/Hold</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {exerciseDef?.id?.includes('fl') || exerciseDef?.id?.includes('pl') ? (
                        <div className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-[8px] font-black text-purple-400 uppercase tracking-widest">
                            Vision-Ready
                        </div>
                    ) : null}
                    <div className={clsx("transition-transform duration-300", isActive ? "rotate-180 text-primary" : "text-gray-500")}>
                        <ChevronDown size={20} />
                    </div>
                </div>
            </button>

            {isActive && (
                <div className="p-4 pt-0 pl-16 pr-4 pb-6 space-y-4">
                    {/* Vision AI Stub */}
                    <div className="bg-black/60 rounded-xl border border-white/5 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={clsx("w-10 h-10 rounded-full flex items-center justify-center transition-colors", 
                                visionActive ? "bg-green-500/20 text-green-500" : "bg-white/5 text-gray-600")}>
                                <Video size={18} className={clsx(visionActive && "animate-pulse")} />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase text-white tracking-widest">Vision-AI Engine</div>
                                <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                                    {visionActive ? "Analyzing Form (Joint Angles Active)" : "Standing By for Feed"}
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setVisionActive(!visionActive); }}
                            className={clsx("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border",
                                visionActive ? "bg-green-500 text-black border-green-500" : "bg-white/5 text-white border-white/10 hover:bg-white/10")}>
                            {visionActive ? "Active" : "Enable"}
                        </button>
                    </div>

                    <div className="space-y-2">
                        {dayExercise.note && (
                            <div className={clsx("flex items-start gap-2 text-xs p-3 rounded-lg font-medium",
                                (dayExercise.note.includes("HFM") || dayExercise.note.includes("Bio-Hack"))
                                    ? "bg-purple-900/30 border border-purple-500/50 text-purple-200"
                                    : "text-accent bg-accent/10 border border-accent/20")}>
                                <Info size={14} className="mt-0.5 shrink-0" />
                                <span className="italic">{dayExercise.note}</span>
                            </div>
                        )}
                        {leverMod && (
                            <div className="flex items-start gap-2 text-xs p-3 rounded-lg bg-orange-900/30 border border-orange-500/50 text-orange-200 animate-pulse">
                                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                                <span><strong className="uppercase font-black">Safety Adapt:</strong> {leverMod}</span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        {Array.from({ length: dayExercise.sets || exerciseDef?.default_sets || 1 }).map((_, setIndex) => {
                            const setData = currentSets[setIndex] || { reps: '', load: '', completed: false };
                            return (
                                <div key={setIndex} className={clsx("grid grid-cols-12 gap-2 items-center bg-black/40 p-2 rounded-lg border transition-colors group/set",
                                    setData.completed ? "border-green-500/30 bg-green-500/5" : "border-white/5 hover:border-primary/30")}>
                                    <div className="col-span-1 font-black text-gray-500 pl-2 text-xs">{setIndex + 1}</div>
                                    <div className="col-span-3">
                                        <input 
                                            type="text"
                                            value={setData.reps}
                                            onChange={(e) => updateSet(globalIdx, setIndex, 'reps', e.target.value)}
                                            placeholder={dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold}
                                            className="w-full bg-transparent border-b border-white/10 focus:border-primary outline-none text-center py-1 text-white font-bold text-sm transition-colors" />
                                    </div>
                                    <div className="col-span-3">
                                        <input 
                                            type="text"
                                            value={setData.load}
                                            onChange={(e) => updateSet(globalIdx, setIndex, 'load', e.target.value)}
                                            placeholder={dayExercise.rpe?.toString() || exerciseDef?.default_rpe?.toString() || 'Load'}
                                            className="w-full bg-transparent border-b border-white/10 focus:border-primary outline-none text-center py-1 text-white font-bold text-sm transition-colors" />
                                    </div>
                                    <div className={clsx(isSkill ? "col-span-3" : "col-span-5", "flex justify-end pr-2")}>
                                        <button
                                            onClick={() => toggleSetComplete(globalIdx, setIndex, exerciseName)}
                                            className={clsx("w-6 h-6 rounded-full border transition-all flex items-center justify-center group-hover/set:scale-110 shadow-lg",
                                                setData.completed ? "bg-green-500 border-green-500 text-black" : "border-white/20 hover:bg-primary hover:border-primary")}>
                                            {setData.completed ? <CheckCircle2 size={12} /> : <Circle size={10} className="text-white group-hover/set:hidden" />}
                                            {!setData.completed && <CheckCircle2 size={10} className="hidden group-hover/set:block text-black" />}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
