import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, PlayCircle, Printer, Save, AlertTriangle } from 'lucide-react';
import { plans } from '../data/plans';
import { exercises } from '../data/exercises';
import { Timer } from './Timer';
import { PrintableWorkout } from './PrintableWorkout';
import { checkPainKillSwitch, suggestLeverModification } from '../utils/autoregulation';
import clsx from 'clsx';

interface WorkoutViewProps {
    selectedPlanId: string;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({ selectedPlanId }) => {
    const plan = plans.find(p => p.id === selectedPlanId);
    const [activeDayId, setActiveDayId] = useState<string | null>(null);
    const [activeExerciseIndex, setActiveExerciseIndex] = useState<number | null>(null);
    const [showPrint, setShowPrint] = useState(false);
    
    // Exercise-specific Pain Tracking
    const [exercisePain, setExercisePain] = useState<Record<string, number>>({});

    // Session Summary State
    const [sessionSummary, setSessionSummary] = useState({
        feeling: 5,
        energy: 5,
        pain: '',
        notes: ''
    });

    if (!plan) return <div>Plan not found</div>;

    const activeDay = activeDayId ? plan.days.find(d => d.id === activeDayId) : null;

    const handlePainChange = (exerciseId: string, level: number) => {
        setExercisePain(prev => ({ ...prev, [exerciseId]: level }));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white">Workout Log</h2>
                    <p className="text-gray-400 mt-1">Plan: <span className="text-primary font-bold">{plan.name}</span></p>
                </div>
            </div>

            {!activeDay ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plan.days.map((day) => (
                        <button
                            key={day.id}
                            onClick={() => setActiveDayId(day.id)}
                            className="card text-left hover:border-primary/50 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{day.name}</h3>
                                <PlayCircle className="text-gray-500 group-hover:text-primary transition-colors" />
                            </div>
                            <p className="text-sm text-gray-400 mb-4">{day.focus}</p>
                            <div className="text-xs text-gray-500">
                                {day.exercises.length} Exercises
                            </div>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="space-y-6">
                    <button
                        onClick={() => setActiveDayId(null)}
                        className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
                    >
                        ← Back to Days
                    </button>

                    {showPrint && (
                        <PrintableWorkout
                            plan={plan}
                            day={activeDay}
                            onClose={() => setShowPrint(false)}
                        />
                    )}

                    <div className="bg-surface rounded-xl border border-white/5 overflow-hidden">
                        <div className="p-6 border-b border-white/5 bg-black/20 flex justify-between items-start">
                            <div>
                                <h3 className="text-2xl font-bold text-white">{activeDay.name}</h3>
                                <p className="text-gray-400">{activeDay.focus}</p>
                            </div>
                            <button
                                onClick={() => setShowPrint(true)}
                                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 hover:text-white transition-colors"
                                title="Print Workout Sheet"
                            >
                                <Printer size={20} />
                            </button>
                        </div>

                        <div className="divide-y divide-white/5">
                            {activeDay.exercises.map((dayExercise, index) => {
                                const exerciseDef = exercises.find(e => e.id === dayExercise.exerciseId);
                                const isActive = activeExerciseIndex === index;
                                const isSkill = exerciseDef?.type === 'skill';
                                const currentPain = exercisePain[dayExercise.exerciseId] || 0;
                                const killSwitch = checkPainKillSwitch(currentPain, "Psoas/LWS");
                                const leverMod = suggestLeverModification(currentPain, exerciseDef?.name || "");

                                return (
                                    <div key={index} className={clsx("transition-all", isActive ? "bg-white/5" : "")}>
                                        <button
                                            onClick={() => setActiveExerciseIndex(isActive ? null : index)}
                                            className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={clsx(
                                                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                                                    isActive ? "bg-primary text-white" : "bg-white/10 text-gray-400"
                                                )}>
                                                    {index + 1}
                                                </div>
                                                <div className="text-left">
                                                    <div className="font-bold text-white">{exerciseDef?.name || dayExercise.exerciseId}</div>
                                                    <div className="text-xs text-gray-400 flex gap-2">
                                                        <span>{dayExercise.sets} Sets</span>
                                                        <span>•</span>
                                                        <span>{dayExercise.reps || dayExercise.duration}</span>
                                                        <span>•</span>
                                                        <span>{dayExercise.rest}s Rest</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {isActive ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>

                                        {isActive && (
                                            <div className="p-4 pt-0 pl-16 pr-4 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
                                                {/* BIO-HACKS & ALERTS */}
                                                <div className="space-y-2">
                                                    {dayExercise.note && (
                                                        <div className={clsx(
                                                            "flex items-start gap-2 text-sm p-3 rounded-lg",
                                                            (dayExercise.note.includes("HFM") || dayExercise.note.includes("Bio-Hack") || dayExercise.note.includes("Cluster") || dayExercise.note.includes("auto-timer") || dayExercise.note.includes("ATP") || dayExercise.note.includes("LWS-Schmerz"))
                                                                ? "bg-purple-900/30 border border-purple-500/50 text-purple-200"
                                                                : "text-accent bg-accent/10"
                                                        )}>
                                                            <Info size={16} className="mt-0.5 shrink-0" />
                                                            <span>
                                                                {(dayExercise.note.includes("HFM") || dayExercise.note.includes("auto-timer") || dayExercise.note.includes("LWS-Schmerz")) 
                                                                    ? <strong className="text-purple-400 mr-2">BIO-HACK / LOGIC:</strong> 
                                                                    : null}
                                                                {dayExercise.note}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {leverMod && (
                                                        <div className="flex items-start gap-2 text-sm p-3 rounded-lg bg-orange-900/30 border border-orange-500/50 text-orange-200 animate-pulse">
                                                            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                                                            <span><strong>SAFETY ADAPT:</strong> {leverMod}</span>
                                                        </div>
                                                    )}

                                                    {killSwitch.stop && (
                                                        <div className="flex items-start gap-2 text-sm p-3 rounded-lg bg-red-900/50 border-2 border-red-500 text-red-100 font-bold shadow-lg shadow-red-900/20">
                                                            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                                                            <span>{killSwitch.message}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* PAIN TRACKING FOR SKILLS */}
                                                {(isSkill || exerciseDef?.id.includes('fl') || exerciseDef?.id.includes('pl')) && (
                                                    <div className="bg-black/20 p-3 rounded-lg border border-white/5 mb-4">
                                                        <label className="text-[10px] text-gray-500 uppercase font-bold block mb-2">Pain Level (Psoas/LWS)</label>
                                                        <input
                                                            type="range"
                                                            min="0"
                                                            max="10"
                                                            value={currentPain}
                                                            onChange={(e) => handlePainChange(dayExercise.exerciseId, parseInt(e.target.value))}
                                                            className="w-full accent-primary"
                                                        />
                                                        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                                                            <span>Kein Schmerz</span>
                                                            <span className={clsx("font-bold", currentPain >= 4 ? "text-red-400" : "text-primary")}>{currentPain}/10</span>
                                                            <span>Maximal</span>
                                                        </div>
                                                    </div>
                                                )}

                                                {dayExercise.exerciseId === 'straddle-pl-cluster' && (
                                                    <div className="mt-4">
                                                        <Timer defaultDuration={15} label="Cluster Pause (15s)" />
                                                    </div>
                                                )}

                                                <div className="space-y-2">
                                                    <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 uppercase font-bold mb-1 px-2">
                                                        <div className="col-span-1">Set</div>
                                                        <div className="col-span-3">{isSkill || exerciseDef?.type === 'mobility' ? 'Duration (s)' : 'Reps'}</div>
                                                        <div className="col-span-3">{exerciseDef?.type === 'weighted' ? 'Weight (kg)' : 'RPE'}</div>
                                                        {isSkill && <div className="col-span-3">Quality (1-10)</div>}
                                                        <div className={isSkill ? "col-span-2" : "col-span-5"}>Status</div>
                                                    </div>

                                                    {Array.from({ length: dayExercise.sets }).map((_, setIndex) => (
                                                        <div key={setIndex} className="grid grid-cols-12 gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/5">
                                                            <div className="col-span-1 font-bold text-gray-400 pl-2">{setIndex + 1}</div>
                                                            <div className="col-span-3">
                                                                <input
                                                                    type="number"
                                                                    placeholder={dayExercise.reps?.toString().split('-')[0] || dayExercise.duration?.toString().replace('s', '')}
                                                                    className="w-full bg-transparent border-b border-white/20 focus:border-primary outline-none text-center py-1 text-white"
                                                                />
                                                            </div>
                                                            <div className="col-span-3">
                                                                <input
                                                                    type="number"
                                                                    placeholder={dayExercise.rpe}
                                                                    className="w-full bg-transparent border-b border-white/20 focus:border-primary outline-none text-center py-1 text-white"
                                                                />
                                                            </div>
                                                            {isSkill && (
                                                                <div className="col-span-3">
                                                                    <input
                                                                        type="number"
                                                                        placeholder="-"
                                                                        max={10}
                                                                        className="w-full bg-transparent border-b border-white/20 focus:border-primary outline-none text-center py-1 text-white"
                                                                    />
                                                                </div>
                                                            )}
                                                            <div className={isSkill ? "col-span-2 flex justify-end" : "col-span-5 flex justify-end"}>
                                                                <button className="w-6 h-6 rounded border border-white/20 hover:bg-primary hover:border-primary transition-colors" />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="mt-4 pt-4 border-t border-white/5">
                                                    <Timer defaultDuration={dayExercise.rest} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Session Summary Section */}
                        <div className="p-6 border-t border-white/5 bg-black/40">
                            <h4 className="text-lg font-bold text-white mb-4">Session Summary</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold block mb-2">Feeling (1-10)</label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={sessionSummary.feeling}
                                            onChange={(e) => setSessionSummary({ ...sessionSummary, feeling: parseInt(e.target.value) })}
                                            className="w-full accent-primary"
                                        />
                                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                                            <span>Bad</span>
                                            <span className="text-white font-bold">{sessionSummary.feeling}</span>
                                            <span>Great</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold block mb-2">Energy (1-10)</label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={sessionSummary.energy}
                                            onChange={(e) => setSessionSummary({ ...sessionSummary, energy: parseInt(e.target.value) })}
                                            className="w-full accent-primary"
                                        />
                                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                                            <span>Low</span>
                                            <span className="text-white font-bold">{sessionSummary.energy}</span>
                                            <span>High</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold block mb-2">Pain / Issues</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Left shoulder pinch..."
                                            value={sessionSummary.pain}
                                            onChange={(e) => setSessionSummary({ ...sessionSummary, pain: e.target.value })}
                                            className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm focus:border-primary outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold block mb-2">Notes</label>
                                        <textarea
                                            placeholder="General thoughts..."
                                            value={sessionSummary.notes}
                                            onChange={(e) => setSessionSummary({ ...sessionSummary, notes: e.target.value })}
                                            className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm focus:border-primary outline-none h-20 resize-none"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end">
                                <button className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors">
                                    <Save size={18} />
                                    Finish Workout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
