import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, PlayCircle, Printer, Save, AlertTriangle } from 'lucide-react';
import { Timer } from './Timer';
import { PrintableWorkout } from './PrintableWorkout';
import { checkPainKillSwitch, suggestLeverModification } from '../utils/autoregulation';
import { useAppState } from '../context/useAppState';
import { AtlasService } from '../services/atlasService';
import type { AtlasResponse } from '../services/atlasService';
import { ATLAS_COACH_PROMPT } from '../services/atlasPersona';
import { BrainCircuit, Loader } from 'lucide-react';
import clsx from 'clsx';

interface WorkoutViewProps {
    selectedPlanId: string;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({ selectedPlanId }) => {
    const { apiKey, chatHistory, profile, currentGateCheck, sessions, availablePlans, exerciseLibrary } = useAppState();
    
    // Create lookup map for exercises
    const exercisesMap = React.useMemo(() => {
        return exerciseLibrary.reduce((acc, ex) => ({ ...acc, [ex.id]: ex }), {} as Record<string, any>);
    }, [exerciseLibrary]);

    const plan = availablePlans.find(p => p.id === selectedPlanId);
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

    // Atlas Integration State
    const [isAtlasLoading, setIsAtlasLoading] = useState(false);
    const [atlasAnalysis, setAtlasAnalysis] = useState<AtlasResponse | null>(null);

    const handleAtlasAnalysis = async () => {
        if (!plan) return;
        
        setIsAtlasLoading(true);
        try {
            const workoutData = `Workout abgeschlossen: ${plan.name} - ${activeDay?.name}. Feeling: ${sessionSummary.feeling}/10, Energy: ${sessionSummary.energy}/10. Pain: ${sessionSummary.pain || 'None'}. Notes: ${sessionSummary.notes || 'None'}. Psoas/LWS Pain tracking: ${JSON.stringify(exercisePain)}`;
            const response = await AtlasService.getAtlasResponse(
                apiKey,
                chatHistory,
                profile,
                currentGateCheck,
                sessions,
                `Analysiere dieses Workout und gib mir biomechanisches Feedback und Anpassungen für die nächste Session: ${workoutData}`,
                ATLAS_COACH_PROMPT
            );
            setAtlasAnalysis(response);
        } catch (error) {
            console.error("Atlas analysis failed", error);
        } finally {
            setIsAtlasLoading(false);
        }
    };

    if (!plan) return <div>Plan not found</div>;

    const activeDay = activeDayId ? plan.days.find(d => d.id === activeDayId) : null;

    // Helper to get all exercises for the day
    const getAllExercises = (day: any) => {
        return day.blocks.flatMap((block: any) => block.exercises);
    };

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
                    {plan.days.map((day) => {
                        const dayExercises = getAllExercises(day);
                        return (
                            <button
                                key={day.id}
                                onClick={() => setActiveDayId(day.id)}
                                className="card text-left hover:border-primary/50 transition-all group"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{day.name}</h3>
                                    <PlayCircle className="text-gray-500 group-hover:text-primary transition-colors" />
                                </div>
                                <div className="text-xs text-gray-500">
                                    {dayExercises.length} Exercises in {day.blocks.length} Blocks
                                </div>
                            </button>
                        );
                    })}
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
                            {activeDay.blocks.map((block, blockIdx) => (
                                <div key={blockIdx} className="p-4 bg-black/10">
                                    <h4 className="text-primary font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-primary pl-2">
                                        {block.name}
                                    </h4>
                                    <div className="space-y-2">
                                        {block.exercises.map((dayExercise, exerciseIdx) => {
                                            const exerciseDef = exercisesMap[dayExercise.exercise_id];
                                            const globalIdx = activeDay.blocks.slice(0, blockIdx).reduce((acc, b) => acc + b.exercises.length, 0) + exerciseIdx;
                                            const isActive = activeExerciseIndex === globalIdx;
                                            const isSkill = exerciseDef?.type === 'ISOMETRIC' || exerciseDef?.type === 'ECCENTRIC';
                                            const currentPain = exercisePain[dayExercise.exercise_id] || 0;
                                            const killSwitch = checkPainKillSwitch(currentPain, "Psoas/LWS");
                                            const leverMod = suggestLeverModification(currentPain, exerciseDef?.name || "");

                                            return (
                                                <div key={exerciseIdx} className={clsx("rounded-lg border border-white/5 overflow-hidden transition-all", isActive ? "bg-white/5 border-primary/20" : "bg-black/20")}>
                                                    <button
                                                        onClick={() => setActiveExerciseIndex(isActive ? null : globalIdx)}
                                                        className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className={clsx(
                                                                "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                                                                isActive ? "bg-primary text-white" : "bg-white/10 text-gray-400"
                                                            )}>
                                                                {globalIdx + 1}
                                                            </div>
                                                            <div className="text-left">
                                                                <div className="font-bold text-white">{exerciseDef?.name || dayExercise.exercise_id}</div>
                                                                <div className="text-xs text-gray-400 flex gap-2">
                                                                    <span>{dayExercise.sets || exerciseDef?.default_sets} Sets</span>
                                                                    <span>•</span>
                                                                    <span>{dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold}</span>
                                                                    <span>•</span>
                                                                    <span>{dayExercise.rest || exerciseDef?.rest_seconds}s Rest</span>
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
                                                                        title="Pain Level"
                                                                        aria-label="Pain Level"
                                                                        min="0"
                                                                        max="10"
                                                                        value={currentPain}
                                                                        onChange={(e) => handlePainChange(dayExercise.exercise_id, parseInt(e.target.value))}
                                                                        className="w-full accent-primary"
                                                                    />
                                                                    <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                                                                        <span>Kein Schmerz</span>
                                                                        <span className={clsx("font-bold", currentPain >= 4 ? "text-red-400" : "text-primary")}>{currentPain}/10</span>
                                                                        <span>Maximal</span>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div className="space-y-2">
                                                                <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 uppercase font-bold mb-1 px-2">
                                                                    <div className="col-span-1">Set</div>
                                                                    <div className="col-span-3">{isSkill || exerciseDef?.type === 'MOBILITY' ? 'Duration (s)' : 'Reps'}</div>
                                                                    <div className="col-span-3">{exerciseDef?.category === 'WEIGHTED' ? 'Weight (kg)' : 'RPE'}</div>
                                                                    {isSkill && <div className="col-span-3">Quality (1-10)</div>}
                                                                    <div className={isSkill ? "col-span-2" : "col-span-5"}>Status</div>
                                                                </div>

                                                                {Array.from({ length: dayExercise.sets || exerciseDef?.default_sets || 1 }).map((_, setIndex) => (
                                                                    <div key={setIndex} className="grid grid-cols-12 gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/5">
                                                                        <div className="col-span-1 font-bold text-gray-400 pl-2">{setIndex + 1}</div>
                                                                        <div className="col-span-3">
                                                                            <input
                                                                                type="text"
                                                                                placeholder={dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold}
                                                                                className="w-full bg-transparent border-b border-white/20 focus:border-primary outline-none text-center py-1 text-white"
                                                                            />
                                                                        </div>
                                                                        <div className="col-span-3">
                                                                            <input
                                                                                type="text"
                                                                                placeholder={dayExercise.rpe?.toString() || exerciseDef?.default_rpe.toString()}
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
                                                                            <button title="Status" aria-label="Status" className="w-6 h-6 rounded border border-white/20 hover:bg-primary hover:border-primary transition-colors" />
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                                <Timer defaultDuration={dayExercise.rest || exerciseDef?.rest_seconds || 60} />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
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
                                            title="Feeling Level"
                                            aria-label="Feeling Level"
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
                                            title="Energy Level"
                                            aria-label="Energy Level"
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
                            <div className="mt-6 flex justify-between items-center">
                                <button 
                                    onClick={handleAtlasAnalysis}
                                    disabled={isAtlasLoading}
                                    className="flex items-center gap-2 bg-black/40 border border-primary/30 text-primary px-6 py-2 rounded-lg font-bold hover:bg-primary/10 transition-colors disabled:opacity-50"
                                >
                                    {isAtlasLoading ? <Loader size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
                                    Analyze with ATLAS
                                </button>

                                <button className="flex items-center gap-2 bg-primary text-black px-6 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors">
                                    <Save size={18} />
                                    Finish Workout
                                </button>
                            </div>

                            {atlasAnalysis && (
                                <div className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-white animate-in slide-in-from-top-2">
                                    <div className="flex items-center gap-2 mb-3">
                                        <BrainCircuit size={20} className="text-primary" />
                                        <h4 className="font-bold text-primary">ATLAS Coach Analysis</h4>
                                    </div>
                                    <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                                        {atlasAnalysis.text}
                                    </div>
                                    {atlasAnalysis.chips && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {atlasAnalysis.chips.map((chip, idx) => (
                                                <span key={idx} className="px-3 py-1 bg-black/40 border border-white/10 rounded-full text-xs text-primary font-bold">
                                                    {chip}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
