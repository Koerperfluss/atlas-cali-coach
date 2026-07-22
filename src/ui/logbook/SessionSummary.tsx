import React from 'react';
import { BrainCircuit, Save, Loader, Activity, Zap, TrendingUp } from 'lucide-react';

interface SessionSummaryProps {
    summary: any;
    setSummary: React.Dispatch<React.SetStateAction<any>>;
    onAnalyze: () => void;
    onFinish: () => void;
    isLoading: boolean;
    analysis: any;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({
    summary,
    setSummary,
    onAnalyze,
    onFinish,
    isLoading,
    analysis
}) => {
    return (
        <div className="p-6 border-t border-white/5 bg-black/60">
            <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-black text-white uppercase tracking-tighter italic">Session Finalize</h4>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                    <Activity size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">S-Stack Status: Active</span>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="group">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs text-gray-500 uppercase font-black tracking-widest group-hover:text-primary transition-colors">Feeling</label>
                            <span className="text-xs font-bold text-white italic">{summary.feeling}/10</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={summary.feeling}
                            onChange={(e) => setSummary({ ...summary, feeling: parseInt(e.target.value) })}
                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex justify-between text-[9px] text-gray-600 font-bold uppercase mt-2 tracking-tighter">
                            <span>Sore/Tired</span>
                            <span>Optimized</span>
                            <span>Peak State</span>
                        </div>
                    </div>

                    <div className="group">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs text-gray-500 uppercase font-black tracking-widest group-hover:text-primary transition-colors">Energy Level</label>
                            <span className="text-xs font-bold text-white italic">{summary.energy}/10</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={summary.energy}
                            onChange={(e) => setSummary({ ...summary, energy: parseInt(e.target.value) })}
                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex justify-between text-[9px] text-gray-600 font-bold uppercase mt-2 tracking-tighter">
                            <span>Exhausted</span>
                            <span>Stable</span>
                            <span>Hyper-Drive</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <button 
                        onClick={onAnalyze}
                        disabled={isLoading}
                        className="w-full group relative overflow-hidden p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 transition-all text-left"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] duration-1000 transition-transform" />
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black transition-all">
                                {isLoading ? <Loader className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-black text-white uppercase italic tracking-tighter">Atlas Analysis</div>
                                <div className="text-[10px] text-gray-500 font-medium">{isLoading ? 'Computing neural patterns...' : 'Optimize next session based on today'}</div>
                            </div>
                        </div>
                    </button>

                    <button 
                        onClick={onFinish}
                        className="w-full p-4 rounded-2xl bg-primary text-black font-black uppercase tracking-widest text-xs hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
                    >
                        <Save size={16} />
                        Finalize & Sync Session
                    </button>
                </div>
            </div>

            {analysis && (
                <div className="mt-8 p-5 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-2 mb-3">
                        <Zap size={16} className="text-primary" />
                        <h5 className="text-xs font-black text-white uppercase tracking-widest italic">Atlas Optimization Insight</h5>
                    </div>
                    <p className="text-sm text-gray-300 italic leading-relaxed">
                        {analysis}
                    </p>
                    <div className="mt-4 flex items-center gap-3">
                        <div className="flex items-center gap-2 px-2 py-1 rounded-bg bg-black/40 border border-white/5">
                            <TrendingUp size={12} className="text-green-400" />
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Volume Trend: +4.2%</span>
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1 rounded-bg bg-black/40 border border-white/5">
                            <TrendingUp size={12} className="text-blue-400" />
                            <span className="text-[10px] text-gray-400 font-bold uppercase">RPE Stability: High</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
