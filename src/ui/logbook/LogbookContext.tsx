import React, { createContext, useContext, useState } from 'react';
import { sessionManagerInstance } from '../../core/SessionManager';
import type { ExerciseSet } from '../../core/SessionManager';

interface SetData {
    reps: string;
    load: string;
    quality: string;
    completed: boolean;
}

interface SessionState {
    activeDayId: string | null;
    activeExerciseIndex: number | null;
    exercisePain: Record<string, number>;
    sessionSummary: {
        feeling: number;
        energy: number;
        notes: string;
    };
    workoutData: Record<number, SetData[]>; // globalIdx -> sets
    latestAlert: { status: string; message: string } | null;
}

interface LogbookContextType {
    state: SessionState;
    setState: React.Dispatch<React.SetStateAction<SessionState>>;
    updateSet: (exerciseIdx: number, setIdx: number, field: keyof SetData, value: any) => void;
    toggleSetComplete: (exerciseIdx: number, setIdx: number, exerciseId: string) => Promise<void>;
    updatePain: (exerciseId: string, value: number) => void;
}

const LogbookContext = createContext<LogbookContextType | undefined>(undefined);

export const LogbookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<SessionState>({
        activeDayId: null,
        activeExerciseIndex: null,
        exercisePain: {},
        sessionSummary: {
            feeling: 5,
            energy: 5,
            notes: '',
        },
        workoutData: {},
        latestAlert: null,
    });

    const updateSet = (exerciseIdx: number, setIdx: number, field: keyof SetData, value: any) => {
        setState(prev => {
            const currentExerciseSets = prev.workoutData[exerciseIdx] || [];
            const newSets = [...currentExerciseSets];
            if (!newSets[setIdx]) {
                newSets[setIdx] = { reps: '', load: '', quality: 'Medium', completed: false };
            }
            newSets[setIdx] = { ...newSets[setIdx], [field]: value };
            return { ...prev, workoutData: { ...prev.workoutData, [exerciseIdx]: newSets } };
        });
    };

    const toggleSetComplete = async (exerciseIdx: number, setIdx: number, exerciseId: string) => {
        setState(prev => {
            const currentExerciseSets = prev.workoutData[exerciseIdx] || [];
            const newSets = [...currentExerciseSets];
            const wasCompleted = newSets[setIdx]?.completed || false;
            const isNowCompleted = !wasCompleted;

            if (!newSets[setIdx]) {
                newSets[setIdx] = { reps: '', load: '', quality: 'Medium', completed: false };
            }
            newSets[setIdx] = { ...newSets[setIdx], completed: isNowCompleted };

            if (isNowCompleted) {
                const exerciseSet: ExerciseSet = {
                    id: `${exerciseId}-${setIdx}-${Date.now()}`,
                    exerciseId: exerciseId,
                    reps: parseInt(newSets[setIdx].reps || '0'),
                    weight: parseInt(newSets[setIdx].load || '0'),
                    tut: 0,
                    intensity: 0,
                    painLevel: prev.exercisePain[exerciseId] || 0,
                };

                const result = sessionManagerInstance.logSet(exerciseSet);
                console.log("[LogbookContext] Set Logged:", result);

                if (result.status !== 'OK') {
                    setTimeout(() => {
                        setState(s => ({ ...s, latestAlert: result }));
                        setTimeout(() => setState(s => ({ ...s, latestAlert: null })), 6000);
                    }, 100);
                }
            }

            return { ...prev, workoutData: { ...prev.workoutData, [exerciseIdx]: newSets } };
        });
    };

    const updatePain = (exerciseId: string, value: number) => {
        setState(prev => ({
            ...prev,
            exercisePain: { ...prev.exercisePain, [exerciseId]: value }
        }));
    };

    return (
        <LogbookContext.Provider value={{ state, setState, updateSet, toggleSetComplete, updatePain }}>
            {children}
        </LogbookContext.Provider>
    );
};

export const useLogbook = () => {
    const context = useContext(LogbookContext);
    if (!context) throw new Error('useLogbook must be used within a LogbookProvider');
    return context;
};
