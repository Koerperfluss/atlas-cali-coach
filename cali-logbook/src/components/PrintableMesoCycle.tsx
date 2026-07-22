import React from 'react';
import { Printer } from 'lucide-react';
import { AVAILABLE_PLANS } from '../context/AppData';
import type { TrainingDay, BlockExercise } from '../context/AppTypes';

export const PrintableMesoCycle: React.FC = () => {
    // Use the first available plan as a default for the meso cycle printout
    const plan = AVAILABLE_PLANS[0];

    if (!plan) return <div className="p-8 text-white">No training plan available to print.</div>;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="bg-white text-black p-8 max-w-[210mm] mx-auto min-h-screen font-sans">
            {/* Screen-only Print Button */}
            <div className="print:hidden mb-8 flex justify-between items-center bg-gray-100 p-4 rounded-lg">
                <div>
                    <h2 className="text-xl font-bold">Meso-Zyklus Druckansicht</h2>
                    <p className="text-sm text-gray-600">Drucke diesen Plan für deine Unterlagen.</p>
                </div>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors font-bold"
                >
                    <Printer size={18} />
                    Drucken
                </button>
            </div>

            {/* Header */}
            <div className="border-b-4 border-black pb-4 mb-8">
                <div className="flex justify-between items-baseline">
                    <h1 className="text-4xl font-black uppercase tracking-tighter">{plan.name}</h1>
                    <span className="text-sm font-bold bg-black text-white px-2 py-1">PHASE 1</span>
                </div>
                <div className="flex justify-between mt-4 text-xs font-mono uppercase tracking-widest text-gray-600">
                    <span>Athlet: Sascha</span>
                    <span>Ziel: Skill Mastery + Hypertrophy</span>
                    <span>Start: _________________</span>
                </div>
            </div>

            {/* Training Days Grid */}
            <div className="grid grid-cols-1 gap-8">
                {plan.days.map((day: TrainingDay) => (
                    <div key={day.id} className="break-inside-avoid border-2 border-black p-4">
                        <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
                            <h3 className="font-bold text-xl uppercase italic">{day.name}</h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {day.blocks.map((block, bIdx) => (
                                <div key={bIdx} className="bg-gray-50 p-3">
                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 border-l-2 border-black pl-2">
                                        {block.name}
                                    </h4>
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="text-left border-b border-gray-300">
                                                <th className="py-1">Exercise</th>
                                                <th className="py-1 w-16 text-center">Sets</th>
                                                <th className="py-1 w-24 text-center">Target</th>
                                                <th className="py-1 w-32">Log</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {block.exercises.map((ex: BlockExercise, i: number) => (
                                                <tr key={i} className="border-b border-gray-100 last:border-0">
                                                    <td className="py-2 font-bold uppercase">{ex.exercise_id}</td>
                                                    <td className="py-2 text-center">{ex.sets}</td>
                                                    <td className="py-2 text-center text-gray-600">{ex.reps || ex.duration}</td>
                                                    <td className="py-2 border-l border-gray-100 pl-2 text-gray-300 italic">________</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Weekly Tracker Table */}
            <div className="mt-12 break-inside-avoid">
                <h3 className="font-bold text-lg border-b-2 border-black mb-4 uppercase tracking-wider">Progress Tracking (Woche 1-4)</h3>
                <table className="w-full text-[10px] border-collapse border-2 border-black">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-black p-2 text-left">Woche</th>
                            <th className="border border-black p-2 text-left">Datum</th>
                            <th className="border border-black p-2">Gewicht</th>
                            <th className="border border-black p-2">Skill 1 (s)</th>
                            <th className="border border-black p-2">Skill 2 (s)</th>
                            <th className="border border-black p-2">Compounds (+kg)</th>
                            <th className="border border-black p-2">Notes / RPE</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1, 2, 3, 4].map(week => (
                            <tr key={week} className="h-10">
                                <td className="border border-black p-2 font-bold text-center bg-gray-50">{week}</td>
                                <td className="border border-black p-2"></td>
                                <td className="border border-black p-2"></td>
                                <td className="border border-black p-2"></td>
                                <td className="border border-black p-2"></td>
                                <td className="border border-black p-2"></td>
                                <td className="border border-black p-2"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-12 text-[10px] text-gray-400 text-center uppercase tracking-widest italic">
                Cali Logbook v4.0 • Centralized Data System • BarBulls Engineering
            </div>
        </div>
    );
};
