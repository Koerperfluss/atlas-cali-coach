import { History, Calendar, Clock, Zap, TrendingUp, ChevronRight, Award } from 'lucide-react';
import { useAppState } from '../context/useAppState';
import { motion } from 'framer-motion';

export const ArchivView = () => {
    const { sessions, profile } = useAppState();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="space-y-10 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                <div>
                    <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Archiv</h2>
                    <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-[0.2em] mt-3 flex items-center gap-2">
                        <History size={12} className="text-primary" />
                        Historische Daten & Progress-Logik
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-surface px-6 py-3 rounded-3xl border border-white/5 flex flex-col items-center">
                        <span className="text-[9px] text-neutral-600 font-black uppercase tracking-widest mb-1">XP Status</span>
                        <span className="text-xl font-black text-primary italic leading-none">{profile.xp}</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
                {/* Main Session List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between mb-2 px-2">
                        <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest">Letzte Sessions</h3>
                        <button className="text-[10px] font-black text-primary uppercase tracking-tighter hover:underline">Alle anzeigen</button>
                    </div>
                    
                    {sessions.length === 0 ? (
                        <div className="bg-surface rounded-[40px] border border-white/5 p-12 text-center">
                            <Calendar size={32} className="mx-auto text-neutral-800 mb-4" />
                            <p className="text-sm text-neutral-500 font-medium italic">Noch keine Sessions dokumentiert.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {sessions.map((session) => (
                                <motion.div 
                                    key={session.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="group bg-surface p-6 rounded-[32px] border border-white/5 hover:border-primary/20 transition-all flex items-center justify-between shadow-lg"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                                            <Calendar size={20} className="text-neutral-500" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h4 className="text-sm font-black text-white uppercase italic tracking-tight">{session.training_day_id?.replace(/-/g, ' ') || 'Training Session'}</h4>
                                                <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black border border-primary/20">+{session.xp_earned} XP</span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-1.5">
                                                <div className="flex items-center gap-1">
                                                    <Clock size={10} className="text-neutral-600" />
                                                    <span className="text-[10px] text-neutral-500 font-bold">{formatDate(session.date)}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <TrendingUp size={10} className="text-neutral-600" />
                                                    <span className="text-[10px] text-neutral-500 font-bold">RPE {session.avg_rpe}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/5 hover:bg-primary/20 hover:border-primary/30 transition-all" title="Session Details">
                                        <ChevronRight size={16} className="text-neutral-400 group-hover:text-primary" />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar: Stats & Achievements */}
                <div className="space-y-8">
                    {/* Progress Chart Placeholder */}
                    <div className="bg-surface p-8 rounded-[40px] border border-white/5 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5">
                            <TrendingUp size={80} />
                        </div>
                        <h3 className="text-xs font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Zap size={14} className="text-primary" />
                            Progression Index
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] text-neutral-500 font-black uppercase">Volume</span>
                                <span className="text-sm font-black text-white italic">+12%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: '75%' }} className="h-full bg-primary" />
                            </div>
                            
                            <div className="flex justify-between items-end mt-6">
                                <span className="text-[10px] text-neutral-500 font-black uppercase">Intensity</span>
                                <span className="text-sm font-black text-white italic">+4%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: '40%' }} className="h-full bg-blue-500" />
                            </div>
                        </div>
                    </div>

                    {/* Achievements */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest px-2">Achievements</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: 'First Lever', icon: Award, color: 'text-amber-500' },
                                { label: '92kg Club', icon: Award, color: 'text-blue-500' },
                                { label: '100% Volume', icon: Award, color: 'text-green-500' },
                                { label: 'Elite Form', icon: Award, color: 'text-purple-500' },
                            ].map((ach, i) => (
                                <div key={i} className="p-4 rounded-[32px] bg-surface border border-white/5 flex flex-col items-center text-center group hover:border-white/10 transition-all">
                                    <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${ach.color}`}>
                                        <ach.icon size={20} />
                                    </div>
                                    <span className="text-[9px] font-black text-white uppercase tracking-tighter">{ach.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
