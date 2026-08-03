import React from 'react';
import type { PlanDay, TrainingPlan } from '../types';
import { exercises } from '../data/exercises';

interface PrintableWorkoutProps {
    plan: TrainingPlan;
    day: PlanDay;
    onClose: () => void;
}

export const PrintableWorkout: React.FC<PrintableWorkoutProps> = ({ plan, day, onClose }) => {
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
                        <div className="text-sm italic">{day.focus}</div>
                    </div>
                </div>

                <div className="space-y-6">
                    {day.exercises.map((dayExercise, index) => {
                        const exerciseDef = exercises.find(e => e.id === dayExercise.exerciseId);
                        return (
                            <div key={index} className="break-inside-avoid">
                                <div className="flex justify-between items-baseline mb-1 border-b border-gray-300 pb-1">
                                    <div className="font-bold text-lg">
                                        {index + 1}. {exerciseDef?.name || dayExercise.exerciseId}
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        {dayExercise.sets} Sets • {dayExercise.reps || dayExercise.duration} • {dayExercise.rest}s Rest
                                    </div>
                                </div>

                                {dayExercise.note && (
                                    <div className="text-xs italic text-gray-600 mb-2">
                                        Note: {dayExercise.note}
                                    </div>
                                )}

                                <table className="w-full text-sm border-collapse">
                                    <thead>
                                        <tr className="text-left text-gray-500 text-xs uppercase">
                                            <th className="w-12 border-r border-gray-300 py-1">Set</th>
                                            <th className="w-24 border-r border-gray-300 px-2">Target</th>
                                            <th className="w-24 border-r border-gray-300 px-2">RPE</th>
                                            <th className="px-2">Actual Log (Reps / Weight / Notes)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.from({ length: dayExercise.sets }).map((_, setIndex) => (
                                            <tr key={setIndex} className="border-b border-gray-200 last:border-0">
                                                <td className="py-2 font-bold border-r border-gray-300 text-center">{setIndex + 1}</td>
                                                <td className="px-2 border-r border-gray-300 text-gray-600">
                                                    {dayExercise.reps || dayExercise.duration}
                                                </td>
                                                <td className="px-2 border-r border-gray-300 text-gray-600">
                                                    {dayExercise.rpe || '-'}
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

                <div className="mt-12 pt-4 border-t-2 border-black">
                    <h3 className="font-bold mb-2 uppercase text-sm">Session Notes</h3>
                    <div className="h-32 border border-gray-300 rounded p-2"></div>
                </div>

                <div className="mt-4 text-xs text-center text-gray-400">
                    Generated by Cali Coach Atlas
                </div>
            </div>
        </div>
    );
};
