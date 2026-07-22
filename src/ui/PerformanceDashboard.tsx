import React, { useEffect, useState } from 'react';
import { ZNSManager } from '../core/ZNSManager';
import { SessionManager } from '../core/SessionManager';
import { Activity, Brain, ShieldAlert, Zap, TrendingUp, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export const PerformanceDashboard: React.FC = () => {
    const [metrics, setMetrics] = useState({
        znsScore: 100,
        znsState: 'RECOVERED',
        totalSets: 0,
        lastImpact: 0,
        volumeTrend: '+4.2%'
    });

    useEffect(() => {
        const updateMetrics = () => {
            const stats = SessionManager.getInstance().getSessionStats();
            const zns = ZNSManager.getCurrentScore();
            let state = 'RECOVERED';
            if (zns < 20) state = 'OVERLOAD';
            else if (zns < 40) state = 'CRITICAL';
            else if (zns < 70) state = 'STRAINED';

            const totalSets = Object.values(stats.exerciseStats).reduce((a, b) => a + b, 0);
            const lastLog = stats.logs[stats.logs.length - 1];

            setMetrics(prev => ({ 
                znsScore: zns, 
                znsState: state, 
                totalSets,
                lastImpact: lastLog?.znsImpact || 0,
                volumeTrend: prev.volumeTrend
            }));
        };

        // Initial update
        updateMetrics();

        // Subscribe to live changes
        const unsubscribe = SessionManager.getInstance().subscribe(() => {
            updateMetrics();
        });

        return () => unsubscribe();
    }, []);

    const getZNSColor = () => {
        if (metrics.znsScore < 20) return 'text-red-500';
        if (metrics.znsScore < 40) return 'text-orange-500';
        if (metrics.znsScore < 70) return 'text-amber-500';
        return 'text-emerald-500';
    };

    return (
        <div className="space-y-6 font-mono animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Live Performance</h2>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em]">S-Stack Neural Monitoring</p>
                </div>
                <div className="text-right">
                    <div className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mb-1">System Status</div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active Analyser</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* ZNS Score Card */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-zinc-950 border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-primary/30 transition-all"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Brain size={80} /></div>
                    <div className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em] mb-2">Neural Reservoir</div>
                    <div className={`text-6xl font-black italic tracking-tighter ${getZNSColor()} mb-4`}>
                        {metrics.znsScore}<span className="text-2xl ml-1">%</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                            metrics.znsScore < 40 ? 'bg-red-500 text-white' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/20'
                        }`}>
                            {metrics.znsState}
                        </div>
                    </div>
                </motion.div>

                {/* Volume Stats */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-zinc-950 border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-primary/30 transition-all"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Activity size={80} /></div>
                    <div className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em] mb-2">Session Volume</div>
                    <div className="text-6xl font-black italic tracking-tighter text-white mb-4">
                        {metrics.totalSets}<span className="text-2xl text-zinc-600 ml-1">SET</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-zinc-900 rounded border border-white/5">
                            <TrendingUp size={10} className="text-blue-500" />
                            <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest">{metrics.volumeTrend} vs Last</span>
                        </div>
                    </div>
                </motion.div>

                {/* Impact / Efficiency */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-zinc-950 border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-primary/30 transition-all"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Zap size={80} /></div>
                    <div className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em] mb-2">Last Set Impact</div>
                    <div className="text-6xl font-black italic tracking-tighter text-amber-500 mb-4">
                        {metrics.lastImpact}<span className="text-2xl text-zinc-600 ml-1">J</span>
                    </div>
                    <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.1em]">Neural Restitution Required</div>
                </motion.div>
            </div>

            {/* Visual Gauges */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-zinc-950 border border-white/5 rounded-3xl p-8">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <ShieldAlert size={20} className="text-primary" />
                            <h3 className="text-sm font-black text-white uppercase tracking-widest italic">SSC Efficiency Gauge</h3>
                        </div>
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Target: 60-70% Hold</span>
                    </div>
                    <div className="space-y-4">
                        <div className="h-4 bg-zinc-900 rounded-full overflow-hidden border border-white/5 relative">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: '65%' }}
                                className="h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                            />
                            <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                                <div className="w-[10%] h-full bg-white/10 border-x border-white/20" />
                            </div>
                        </div>
                        <div className="flex justify-between text-[8px] text-zinc-600 font-black uppercase tracking-tighter">
                            <span>Slack State</span>
                            <span>Optimal Neural Adaption</span>
                            <span>Mechanical Fail</span>
                        </div>
                    </div>
                </div>

                <div className="bg-zinc-950 border border-white/5 rounded-3xl p-8">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <BarChart3 size={20} className="text-blue-500" />
                            <h3 className="text-sm font-black text-white uppercase tracking-widest italic">Neural Recovery Curve</h3>
                        </div>
                    </div>
                    <div className="h-20 flex items-end gap-1 px-2">
                        {[40, 65, 80, 55, 30, 45, 90, 75, 60, 85, 95, 100].map((val, i) => (
                            <motion.div 
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${val}%` }}
                                transition={{ delay: i * 0.05 }}
                                className={`flex-1 rounded-t-sm ${i === 11 ? 'bg-primary' : 'bg-zinc-800'}`}
                            />
                        ))}
                    </div>
                    <div className="mt-4 flex justify-between text-[8px] text-zinc-600 font-black uppercase tracking-tighter">
                        <span>Last 12 Sessions</span>
                        <span className="text-zinc-400">Peak Restored</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
