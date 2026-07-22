import React from 'react';
import type { TrainingPlan, TrainingDay, TrainingBlock, BlockExercise } from '../context/AppTypes';
import { useAppState } from '../context/useAppState';

interface PrintableWorkoutProps {
    plan: TrainingPlan;
    day: TrainingDay;
    onClose: () => void;
}

export const PrintableWorkout: React.FC<PrintableWorkoutProps> = ({ plan, day, onClose }) => {
    const { exerciseLibrary } = useAppState();
    
    // Create lookup map for exercises
    const exercisesMap = React.useMemo(() => {
        return exerciseLibrary.reduce((acc, ex) => ({ ...acc, [ex.id]: ex }), {} as Record<string, any>);
    }, [exerciseLibrary]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 bg-white text-black overflow-y-auto">
            {/* No-Print Controls */}
            <div className="print:hidden fixed top-0 left-0 right-0 p-4 bg-gray-800 text-white flex justify-between items-center shadow-lg">
                <h2 className="font-bold">Print Preview</h2>
                <div className="flex gap-4">
                    <button onClick={onClose} className="px-4 py-2 rounded hover:bg-gray-700">Close</button>
                    <button onClick={handlePrint} className="px-4 py-2 bg-primary text-white rounded font-bold hover:bg-primary/80">Print Now</button>
                </div>
            </div>

            {/* Printable Content */}
            <div className="max-w-[210mm] mx-auto mt-20 print:mt-0 p-8 print:p-0">
                <div className="mb-8 border-b-2 border-black pb-4">
                    <div className="flex justify-between items-end mb-2">
                        <h1 className="text-3xl font-bold uppercase tracking-wider">{plan.name}</h1>
                        <div className="text-sm text-gray-600">Date: ____________________</div>
                    </div>
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold">{day.name}</h2>
                    </div>
                </div>

                <div className="space-y-8">
                    {day.blocks.map((block: TrainingBlock, blockIndex: number) => (
                        <div key={blockIndex} className="break-inside-avoid">
                            <h3 className="text-lg font-bold bg-gray-100 p-2 mb-4 border-l-4 border-black uppercase tracking-tight">
                                {block.name}
                            </h3>
                            <div className="space-y-6 pl-2">
                                {block.exercises.map((dayExercise: BlockExercise, exerciseIndex: number) => {
                                    const exerciseDef = exercisesMap[dayExercise.exercise_id];
                                    return (
                                        <div key={exerciseIndex} className="break-inside-avoid">
                                            <div className="flex justify-between items-baseline mb-1 border-b border-gray-300 pb-1">
                                                <div className="font-bold">
                                                    {exerciseIndex + 1}. {exerciseDef?.name || dayExercise.exercise_id}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    {dayExercise.sets || exerciseDef?.default_sets} Sets • {dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold} • {dayExercise.rest || exerciseDef?.rest_seconds}s Rest
                                                </div>
                                            </div>

                                            {dayExercise.note && (
                                                <div className="text-[10px] italic text-gray-500 mb-2">
                                                    Note: {dayExercise.note}
                                                </div>
                                            )}

                                            <table className="w-full text-sm border-collapse">
                                                <thead>
                                                    <tr className="text-left text-gray-500 text-[10px] uppercase">
                                                        <th className="w-12 border-r border-gray-300 py-1">Set</th>
                                                        <th className="w-24 border-r border-gray-300 px-2">Target</th>
                                                        <th className="w-24 border-r border-gray-300 px-2">RPE</th>
                                                        <th className="px-2">Actual Log (Reps / Weight / Notes)</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Array.from({ length: dayExercise.sets || exerciseDef?.default_sets || 1 }).map((_, setIndex) => (
                                                        <tr key={setIndex} className="border-b border-gray-200 last:border-0">
                                                            <td className="py-2 font-bold border-r border-gray-300 text-center">{setIndex + 1}</td>
                                                            <td className="px-2 border-r border-gray-300 text-gray-600">
                                                                {dayExercise.reps || dayExercise.duration || exerciseDef?.default_reps_or_hold}
                                                            </td>
                                                            <td className="px-2 border-r border-gray-300 text-gray-600">
                                                                {dayExercise.rpe || exerciseDef?.default_rpe || '-'}
                                                            </td>
                                                            <td className="px-2">
                                                                {/* Empty space for writing */}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-12 pt-4 border-t-2 border-black">
                    <h3 className="font-bold mb-2 uppercase text-sm">Session Notes</h3>
                    <div className="h-32 border border-gray-300 rounded p-2"></div>
                </div>

                <div className="mt-4 text-xs text-center text-gray-400">
                    Generated by Cali-Logbook
                </div>
            </div>
        </div>
    );
};
