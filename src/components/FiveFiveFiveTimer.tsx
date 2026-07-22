import React, { useState, useEffect, useCallback } from 'react';
import { Timer, Play, Pause, RotateCcw, ShieldCheck, AlertCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';

interface GateProps {
  label: string;
  status: 'pending' | 'active' | 'success' | 'failed';
}

const GateIndicator: React.FC<GateProps> = ({ label, status }) => (
  <div className="flex flex-col items-center gap-2">
    <div className={clsx(
      "w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-500",
      status === 'pending' && "border-white/10 bg-white/5 text-gray-600",
      status === 'active' && "border-primary bg-primary/20 text-primary animate-pulse shadow-[0_0_15px_rgba(255,115,0,0.4)]",
      status === 'success' && "border-green-500 bg-green-500/20 text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]",
      status === 'failed' && "border-red-500 bg-red-500/20 text-red-500"
    )}>
      {status === 'success' ? <ShieldCheck size={24} /> : 
       status === 'failed' ? <XCircle size={24} /> : 
       <span className="font-black text-lg">5s</span>}
    </div>
    <span className={clsx(
      "text-[10px] font-bold uppercase tracking-widest",
      status === 'active' ? "text-primary" : "text-gray-500"
    )}>{label}</span>
  </div>
);

export const FiveFiveFiveTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(5.0);
  const [isActive, setIsActive] = useState(false);
  const [currentGate, setCurrentGate] = useState(0); // 0: High, 1: Mid, 2: Low
  const [gateStatuses, setGateStatuses] = useState<GateProps['status'][]>(['pending', 'pending', 'pending']);
  // workoutLog reserved for future session persistence

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeLeft(5.0);
    setCurrentGate(0);
    setGateStatuses(['pending', 'pending', 'pending']);
  }, []);

  const nextGate = useCallback(() => {
    if (currentGate < 2) {
      const next = currentGate + 1;
      setGateStatuses(prev => {
        const updated = [...prev];
        updated[currentGate] = 'success';
        updated[next] = 'active';
        return updated;
      });
      setCurrentGate(next);
      setTimeLeft(5.0);
    } else {
      setGateStatuses(prev => {
        const updated = [...prev];
        updated[2] = 'success';
        return updated;
      });
      setIsActive(false);
      // Log session completion
    }
  }, [currentGate]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => Math.max(0, prev - 0.1));
      }, 100);
    } else if (isActive && timeLeft <= 0) {
      // Use setTimeout to avoid synchronous setState during effect
      const timeout = setTimeout(() => {
        nextGate();
      }, 0);
      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, nextGate]);

  const handleStart = () => {
    if (currentGate === 0 && !isActive) {
      setGateStatuses(['active', 'pending', 'pending']);
    }
    setIsActive(true);
  };

  return (
    <div className="card border-primary/20 bg-surface/50 backdrop-blur-xl p-8 max-w-md mx-auto overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Timer size={120} className="text-primary" />
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-2xl font-black text-white italic tracking-tighter">5-5-5 SYSTEM</h3>
            <p className="text-[10px] font-bold text-primary tracking-widest uppercase">Scientific Hold Protocol</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-primary font-mono tabular-nums">
              {timeLeft.toFixed(1)}<span className="text-sm ml-1">s</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-12">
          <GateIndicator label="High / Entry" status={gateStatuses[0]} />
          <GateIndicator label="Mid / Deep" status={gateStatuses[1]} />
          <GateIndicator label="Low / Bottom" status={gateStatuses[2]} />
        </div>

        <div className="flex gap-4">
          {!isActive ? (
            <button 
              onClick={handleStart}
              className="flex-1 bg-primary text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95"
            >
              <Play size={20} fill="currentColor" /> START HOLD
            </button>
          ) : (
            <button 
              onClick={() => setIsActive(false)}
              className="flex-1 bg-white/10 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
            >
              <Pause size={20} fill="currentColor" /> PAUSE
            </button>
          )}
          
          <button 
            onClick={resetTimer}
            title="Reset Timer"
            aria-label="Reset Timer"
            className="w-16 bg-white/5 border border-white/10 text-gray-400 rounded-xl flex items-center justify-center hover:text-white transition-all"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5">
          <div className="flex items-center gap-3 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl text-yellow-500/80">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-[11px] leading-tight font-bold italic">
              KILL-SWITCH: Form-Verlust (Hohlkreuz) → Sofort-Abbruch & RPE 10 loggen.
            </p>
          </div>
        </div>
      </div>
      
      {/* Background Cyber-Grid Decor */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
        <div className="w-full h-full bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]" />
      </div>
    </div>
  );
};
