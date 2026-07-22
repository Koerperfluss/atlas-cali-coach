
import React, { useState, useEffect, useMemo } from 'react';
import { ModularShell } from '../ui/ModularShell';
import { LogbookGrid } from '../ui/logbook/LogbookGrid';
import { useLogbook } from '../ui/logbook/LogbookContext';
import { samplePlan } from '../data/samplePlan';
import { exercises as exercisesData } from '../data/exercises.json';
import { AtlasCoTChain } from '../services/AtlasCoTChain';
import { PerformanceDashboard } from '../ui/PerformanceDashboard';
import { sessionManagerInstance } from '../core/SessionManager';
import { ZNSManager } from '../core/ZNSManager';
import { LogbookService } from '../services/LogbookService';
import { Activity, MessageSquare, BookOpen, Dumbbell, Database } from 'lucide-react';

import { VisionInterface } from '../ui/coach/VisionInterface';
import { Onboarding } from '../ui/onboarding/Onboarding';
import { ProfileManager } from '../services/ProfileManager';
import type { UserProfile } from '../services/ProfileManager';
import { Wissensarchiv } from '../ui/Wissensarchiv';
import { motion } from 'framer-motion';

type TabId = 'Coach' | 'Archiv' | 'Logbook' | 'Database';

const TABS: { id: TabId; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'Coach',    label: 'KI-Coach',      icon: MessageSquare },
    { id: 'Archiv',   label: 'Wissensarchiv', icon: BookOpen },
    { id: 'Logbook',  label: 'Logbuch',       icon: Dumbbell },
    { id: 'Database', label: 'Übungen',       icon: Database },
];


export const MainHub = () => {
    const [activeTab, setActiveTab] = useState<TabId>('Logbook');
    const { state, setState } = useLogbook();
    const [atlasAnalysis, setAtlasAnalysis] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        const load = async () => {
            const p = await ProfileManager.loadProfile();
            setProfile(p);
        };
        load();
    }, []);

    const exercisesMap = useMemo(() => {
        const map: Record<string, any> = {};
        exercisesData.forEach(ex => {
            map[ex.id] = ex;
        });
        return map;
    }, []);

    const handleAnalyze = async () => {
        setIsLoading(true);
        const stats = sessionManagerInstance.getSessionStats();
        const currentScore = ZNSManager.getCurrentScore();
        
        setTimeout(() => {
            const lastLog = stats.logs[stats.logs.length - 1];
            const exerciseDef = lastLog ? exercisesMap[lastLog.exerciseId] : null;
            
            const analysis = AtlasCoTChain.process(
                currentScore,
                { isWithinSweetspot: true, prilepinScore: 85 } as any,
                state.exercisePain[lastLog?.exerciseId || ''] || 0,
                exerciseDef?.type || 'STRENGTH',
                exerciseDef?.name || 'Unknown',
                2
            );

            setAtlasAnalysis(analysis);
            setIsLoading(false);
        }, 1500);
    };

    const handleStartSession = (dayId: string) => {
        sessionManagerInstance.initializeSession();
        setState(prev => ({ ...prev, activeDayId: dayId, workoutData: {} }));
    };

    const handleFinish = () => {
        const stats = sessionManagerInstance.getSessionStats();
        LogbookService.saveSession(stats as any);
        sessionManagerInstance.endSession();
        setAtlasAnalysis(null);
        setState(prev => ({ ...prev, activeDayId: null, workoutData: {} }));
        alert("SESSION SYNCED: All neural patterns saved to Atlas Knowledge Base.");
    };

    return (
        <>
            {!profile && <Onboarding onComplete={(p) => setProfile(p)} />}
            <ModularShell activeModule={activeTab}>
                <div className="max-w-7xl mx-auto px-4 py-6">

                    {/* ─── Mobile-optimized Tab Bar ─────────────────── */}
                    <nav className="flex gap-1 mb-8 bg-zinc-900/60 p-1.5 rounded-2xl border border-white/5 backdrop-blur-xl overflow-x-auto no-scrollbar">
                        {TABS.map(({ id, label, icon: Icon }) => {
                            const IconComp = Icon as React.ComponentType<{size: number; className?: string}>;
                            return (
                            <motion.button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                whileTap={{ scale: 0.96 }}
                                className={`
                                    flex items-center gap-2 px-4 py-2.5 rounded-xl 
                                    text-[9px] font-black uppercase tracking-[0.15em] 
                                    transition-all duration-300 whitespace-nowrap flex-1 justify-center
                                    ${activeTab === id
                                        ? 'bg-primary text-black shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                                        : 'text-zinc-500 hover:text-white hover:bg-white/5'
                                    }
                                `}
                            >
                                <IconComp size={12} className={activeTab === id ? 'text-black' : 'text-zinc-500'} />
                                <span className="hidden sm:inline">{label}</span>
                                <span className="sm:hidden">{label.split(' ')[0]}</span>
                            </motion.button>
                            );
                        })}
                    </nav>

                    {/* ─── Tab Content ──────────────────────────────── */}

                    {/* KI-COACH Tab */}
                    {activeTab === 'Coach' && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="space-y-8"
                        >
                            {/* Hero */}
                            <div className="text-center py-10">
                                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary/20 relative">
                                    <motion.div
                                        animate={{ scale: [1, 1.1, 1] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                        className="w-12 h-12 bg-primary rounded-full shadow-[0_0_30px_rgba(245,158,11,0.6)]"
                                    />
                                </div>
                                <h2 className="text-4xl font-black italic uppercase text-white mb-2 tracking-tighter">Atlas Intelligence</h2>
                                <p className="text-zinc-500 max-w-md mx-auto font-black uppercase text-[8px] tracking-[0.4em]">Neural Engine: ZNS-Manager · SSC-Engine · CoT-Chain</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* CoT Analysis Quote */}
                                <div className="p-10 bg-zinc-900/50 border border-white/5 rounded-[40px] backdrop-blur-2xl flex flex-col justify-center space-y-6">
                                    {atlasAnalysis ? (
                                        <>
                                            <div className="space-y-3">
                                                {atlasAnalysis.steps?.map((step: any, i: number) => (
                                                    <div key={i} className="flex gap-3 items-start">
                                                        <span className="w-5 h-5 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-[8px] font-black text-primary shrink-0 mt-0.5">{i + 1}</span>
                                                        <p className="text-xs text-zinc-400 leading-relaxed">{step.reasoning}</p>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
                                                <p className="text-sm font-black text-primary uppercase tracking-tighter">{atlasAnalysis.finalInstruction}</p>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-xl text-zinc-300 leading-relaxed italic font-medium">
                                            "S-STACK Operational. Analyzing 72h neural recovery windows. Knowledge base distillation at 98% efficiency. Standing by for biomechanical telemetry."
                                        </p>
                                    )}

                                    {/* Analyze Button */}
                                    <button
                                        onClick={handleAnalyze}
                                        disabled={isLoading}
                                        className="mt-4 px-6 py-3 rounded-2xl bg-primary text-black text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_10px_20px_rgba(245,158,11,0.2)]"
                                    >
                                        {isLoading ? 'Analysiere…' : 'CoT-Analyse starten'}
                                    </button>
                                </div>

                                {/* Vision Interface */}
                                <VisionInterface exerciseId={state.activeDayId || 'planche-001'} />
                            </div>

                            {/* Live Performance Dashboard */}
                            <div className="mt-8">
                                <h3 className="text-xs font-black text-neutral-500 uppercase tracking-[0.3em] mb-4">Live Performance</h3>
                                <PerformanceDashboard />
                            </div>
                        </motion.div>
                    )}

                    {/* WISSENSARCHIV Tab */}
                    {activeTab === 'Archiv' && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <Wissensarchiv />
                        </motion.div>
                    )}

                    {/* LOGBUCH Tab */}
                    {activeTab === 'Logbook' && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <LogbookGrid
                                plan={samplePlan}
                                activeDayId={state.activeDayId}
                                setActiveDayId={(id) => id ? handleStartSession(id) : setState(prev => ({ ...prev, activeDayId: null }))}
                                activeExerciseIndex={state.activeExerciseIndex}
                                setActiveExerciseIndex={(idx) => setState(prev => ({ ...prev, activeExerciseIndex: idx }))}
                                exercisePain={state.exercisePain}
                                sessionSummary={state.sessionSummary}
                                setSessionSummary={(val) => setState(prev => ({ ...prev, sessionSummary: typeof val === 'function' ? val(prev.sessionSummary) : val }))}
                                onAnalyze={handleAnalyze}
                                onFinish={handleFinish}
                                isAtlasLoading={isLoading}
                                atlasAnalysis={atlasAnalysis}
                                exercisesMap={exercisesMap}
                            />
                        </motion.div>
                    )}

                    {/* ÜBUNGSDATENBANK Tab */}
                    {activeTab === 'Database' && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="space-y-6"
                        >
                            {/* Header */}
                            <div>
                                <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
                                    Übungs<span className="text-primary">datenbank</span>
                                </h2>
                                <p className="text-[10px] text-neutral-600 font-black uppercase tracking-[0.3em] mt-2">
                                    {exercisesData.length} biomechanisch getaggte Übungen
                                </p>
                            </div>

                            {/* Exercise Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {exercisesData.map(ex => (
                                    <motion.div
                                        key={ex.id}
                                        whileHover={{ scale: 1.01, translateY: -3 }}
                                        className="group p-7 bg-zinc-950 border border-white/5 rounded-[28px] hover:border-primary/40 transition-all relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 p-5 opacity-5 group-hover:opacity-15 transition-opacity">
                                            <Activity size={48} />
                                        </div>
                                        <div className="flex justify-between items-start mb-5">
                                            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[8px] text-emerald-500 font-black uppercase tracking-[0.2em]">
                                                {ex.markers.muscleGroup}
                                            </span>
                                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-lg border ${
                                                ex.type === 'SKILL'
                                                    ? 'text-purple-400 border-purple-400/20 bg-purple-400/10'
                                                    : 'text-blue-400 border-blue-400/20 bg-blue-400/10'
                                            }`}>
                                                {ex.type}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-black text-white italic uppercase tracking-tighter group-hover:text-primary transition-colors mb-4 leading-tight">
                                            {ex.name}
                                        </h3>
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {ex.markers.primaryMarkers.map((m: string) => (
                                                    <span key={m} className="px-2.5 py-1 bg-white/5 rounded-lg text-[8px] text-zinc-400 font-bold uppercase tracking-wider border border-white/5">
                                                        {m}
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="pt-3 border-t border-white/5">
                                                <p className="text-[10px] text-zinc-500 italic leading-relaxed">
                                                    <strong className="text-primary uppercase not-italic mr-1">ZNS Factor:</strong>
                                                    {(ex as any).zns_impact_multiplier ?? (ex as any).znsImpactMultiplier ?? '—'}×
                                                </p>
                                                <p className="text-[10px] text-zinc-600 italic leading-relaxed mt-1 line-clamp-2">
                                                    {ex.science?.cue}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                </div>
            </ModularShell>
        </>
    );
};
