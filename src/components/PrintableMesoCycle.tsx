import React from 'react';
import { Printer } from 'lucide-react';
import { plans } from '../data/plans';

export const PrintableMesoCycle: React.FC = () => {
    const plan = plans.find(p => p.id === 'optimized-evidence-based');

    if (!plan) return <div>Plan not found</div>;

    const profileName = React.useMemo(() => {
        const raw = localStorage.getItem('atlas_user_profile');
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                return parsed.name || 'Athlete';
            } catch {
                return 'Athlete';
            }
        }
        return 'Athlete';
    }, []);

    const handlePrint = () => {
        window.print();
    };

    // Helper to get specific day content
    const getDay = (id: string) => plan.days.find(d => d.id === id);

    const mainDays = [
        getDay('day-1-fl-push'),
        getDay('day-2-planche-pull')
    ];

    const miniSessions = [
        getDay('mini-session-tue'),
        getDay('mini-session-wed'),
        getDay('mini-session-fri'),
        getDay('mini-session-sat')
    ];

    return (
        <div className="bg-white text-black p-8 max-w-[210mm] mx-auto min-h-screen">
            {/* Screen-only Print Button */}
            <div className="print:hidden mb-8 flex justify-between items-center bg-gray-100 p-4 rounded-lg">
                <div>
                    <h2 className="text-xl font-bold">Meso-Zyklus Druckansicht</h2>
                    <p className="text-sm text-gray-600">Drucke diesen Plan für deine Unterlagen.</p>
                </div>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors"
                >
                    <Printer size={18} />
                    Drucken
                </button>
            </div>

            {/* Header */}
            <div className="border-b-2 border-black pb-4 mb-6">
                <h1 className="text-3xl font-bold uppercase tracking-tight">Meso-Zyklus: Phase 1 (Woche 1-4)</h1>
                <div className="flex justify-between mt-2 text-sm font-mono">
                    <span>ATHLET: {profileName}</span>
                    <span>ZIEL: Front Lever + Planche + Cut</span>
                    <span>START: ___________</span>
                </div>
            </div>

            {/* Main Training Days Grid */}
            <div className="mb-8">
                <h3 className="font-bold text-lg border-b border-black mb-4">HAUPT-EINHEITEN (Mo/Do)</h3>
                <div className="grid grid-cols-2 gap-6">
                    {mainDays.map(day => day && (
                        <div key={day.id} className="border border-gray-300 p-4 rounded">
                            <h4 className="font-bold text-lg mb-1">{day.name}</h4>
                            <p className="text-xs text-gray-600 mb-3 italic">{day.focus}</p>

                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b border-gray-200 text-left">
                                        <th className="py-1">Übung</th>
                                        <th className="py-1">Sets</th>
                                        <th className="py-1">Last/Zeit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {day.exercises.map((ex, i) => (
                                        <tr key={i} className="border-b border-gray-100">
                                            <td className="py-1 pr-2 font-medium">{ex.exerciseId}</td>
                                            <td className="py-1">{ex.sets}</td>
                                            <td className="py-1">{ex.reps || ex.duration}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>
            </div>

            {/* Mini Sessions Grid */}
            <div className="mb-8">
                <h3 className="font-bold text-lg border-b border-black mb-4">MINI-SESSIONS (Di/Mi/Fr/Sa)</h3>
                <div className="grid grid-cols-2 gap-4">
                    {miniSessions.map(day => day && (
                        <div key={day.id} className="border border-gray-200 p-3 rounded bg-gray-50">
                            <h4 className="font-bold text-sm mb-1">{day.name}</h4>
                            <ul className="text-xs space-y-1">
                                {day.exercises.map((ex, i) => (
                                    <li key={i} className="flex justify-between">
                                        <span>• {ex.exerciseId}</span>
                                        <span className="font-mono text-gray-600">{ex.sets}x {ex.reps || ex.duration}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Weekly Tracker Table */}
            <div>
                <h3 className="font-bold text-lg border-b border-black mb-4">TRACKING WOCHE 1-4</h3>
                <table className="w-full text-xs border-collapse border border-gray-300">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 p-2 text-left">Woche</th>
                            <th className="border border-gray-300 p-2 text-left">Datum</th>
                            <th className="border border-gray-300 p-2">Gewicht (Mo)</th>
                            <th className="border border-gray-300 p-2">FL Hold (s)</th>
                            <th className="border border-gray-300 p-2">Planche (s)</th>
                            <th className="border border-gray-300 p-2">Dips (+kg)</th>
                            <th className="border border-gray-300 p-2">Pullups (+kg)</th>
                            <th className="border border-gray-300 p-2">Notizen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1, 2, 3, 4].map(week => (
                            <tr key={week} className="h-12">
                                <td className="border border-gray-300 p-2 font-bold text-center">{week}</td>
                                <td className="border border-gray-300 p-2">___/___</td>
                                <td className="border border-gray-300 p-2"></td>
                                <td className="border border-gray-300 p-2"></td>
                                <td className="border border-gray-300 p-2"></td>
                                <td className="border border-gray-300 p-2"></td>
                                <td className="border border-gray-300 p-2"></td>
                                <td className="border border-gray-300 p-2"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-8 text-[10px] text-gray-500 text-center">
                Generated by Cali Coach Atlas • Evidence-Based Training Log
            </div>
        </div>
    );
};
