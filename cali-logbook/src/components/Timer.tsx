import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

interface TimerProps {
    defaultDuration?: number; // in seconds
    autoStart?: boolean;
    label?: string;
}

export const Timer: React.FC<TimerProps> = ({ defaultDuration = 120, autoStart = false, label = "Rest Timer" }) => {
    const [timeLeft, setTimeLeft] = useState(defaultDuration);
    const [isActive, setIsActive] = useState(autoStart);
    const [initialDuration, setInitialDuration] = useState(defaultDuration);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setInitialDuration(defaultDuration);
         
        setTimeLeft(defaultDuration);
         
        setIsActive(autoStart);
    }, [defaultDuration, autoStart]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsActive(false);
        }

        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(initialDuration);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = ((initialDuration - timeLeft) / initialDuration) * 100;

    return (
        <div className="bg-black/30 rounded-xl p-4 border border-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                            className="text-gray-700"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                        />
                        <path
                            className={clsx("transition-all duration-1000 ease-linear", timeLeft === 0 ? "text-green-500" : "text-primary")}
                            strokeDasharray={`${progress}, 100`}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                        />
                    </svg>
                    <span className="text-xs font-bold">{formatTime(timeLeft)}</span>
                </div>
                <div>
                    <div className="text-sm font-bold text-gray-300">{label}</div>
                    <div className="text-xs text-gray-500">Target: {formatTime(initialDuration)}</div>
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={toggleTimer}
                    title="Toggle Timer"
                    aria-label="Toggle Timer"
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                    {isActive ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                    onClick={resetTimer}
                    title="Reset Timer"
                    aria-label="Reset Timer"
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                    <RotateCcw size={18} />
                </button>
            </div>
        </div>
    );
};
