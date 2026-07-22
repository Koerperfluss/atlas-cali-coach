
import { ZNSManager, CNSState } from './ZNSManager';

export interface ExerciseSet {
    id: string;
    exerciseId: string;
    reps: number;
    weight: number;
    tut: number;
    intensity: number;
    painLevel: number;
    tempo?: string;
}

export interface SessionState {
    sessionId: string;
    exerciseStats: Record<string, number>; // exerciseId -> completed sets
    isLocked: boolean;
    lockReason?: string;
    timestamp: string;
    logs: Array<{
        exerciseId: string;
        setIdx: number;
        znsImpact: number;
        cnsState: CNSState;
        timestamp: string;
    }>;
}

/**
 * 12-Set Logic Constraints:
 * - SKILL: Max 6 sets (Optimal neural patterning threshold)
 * - STRENGTH: Max 12 sets (Volume fatigue threshold)
 */
const VOLUME_LIMITS: Record<string, number> = {
    SKILL: 6,
    STRENGTH: 12,
    ENDURANCE: 15
};

export class SessionManager {
    private static instance: SessionManager;
    private listeners: Array<(state: SessionState) => void> = [];
    private state: SessionState = {
        sessionId: crypto.randomUUID(),
        exerciseStats: {},
        isLocked: false,
        timestamp: new Date().toISOString(),
        logs: []
    };

    private constructor() {}

    public static getInstance(): SessionManager {
        if (!SessionManager.instance) {
            SessionManager.instance = new SessionManager();
        }
        return SessionManager.instance;
    }

    public subscribe(listener: (state: SessionState) => void): () => void {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notify(): void {
        this.listeners.forEach(listener => listener({ ...this.state }));
    }

    public initializeSession(): void {
        this.state = {
            sessionId: crypto.randomUUID(),
            exerciseStats: {},
            isLocked: false,
            timestamp: new Date().toISOString(),
            logs: []
        };
        ZNSManager.resetScore();
        console.log(`[SessionManager] Session Initialized: ${this.state.sessionId}`);
        this.notify();
    }

    public logSet(set: ExerciseSet, exerciseType: string = 'STRENGTH'): { success: boolean; message: string; status: 'OK' | 'WARNING' | 'STOP' } {
        if (this.state.isLocked) {
            return { success: false, message: `SYSTEM LOCKED: ${this.state.lockReason}`, status: 'STOP' };
        }

        const type = exerciseType.toUpperCase();
        const limit = VOLUME_LIMITS[type] || 12;
        const currentSets = this.state.exerciseStats[set.exerciseId] || 0;
        const znsScoreBefore = ZNSManager.getCurrentScore();

        // 1. Hard Stop: CNS Overload
        if (znsScoreBefore < 20) {
            this.state.isLocked = true;
            this.state.lockReason = "CRITICAL_CNS_EXHAUSTION";
            return { success: false, message: "STOP: CNS fatigue critical. Risk of neural burnout.", status: 'STOP' };
        }

        // 2. Hard Stop: 12-Set Limit
        if (currentSets >= limit) {
            return { success: false, message: `STOP: ${type} volume limit (${limit} sets) reached. Neural adaptation requires termination.`, status: 'STOP' };
        }

        // 3. Process Logging
        const znsImpact = this.calculateImpact(set);
        ZNSManager.updateScore(znsImpact);
        
        const lastPeak = new Date(Date.now() - (48 * 60 * 60 * 1000));
        const cnsState = ZNSManager.calculateCurrentState(lastPeak, znsImpact / 10);

        this.state.exerciseStats[set.exerciseId] = currentSets + 1;
        this.state.logs.push({
            exerciseId: set.exerciseId,
            setIdx: currentSets,
            znsImpact,
            cnsState,
            timestamp: new Date().toISOString()
        });

        // 4. Check for Warnings
        if (set.painLevel > 4) {
            return { success: true, message: "WARNING: High pain level detected. Adjusting leverage.", status: 'WARNING' };
        }

        if (cnsState === CNSState.STRAINED) {
            this.notify();
            return { success: true, message: "WARNING: High neural strain. Focus on execution speed.", status: 'WARNING' };
        }

        this.notify();
        return { success: true, message: "Set logged successfully.", status: 'OK' };
    }

    public triggerKillSwitch(reason: string): void {
        this.state.isLocked = true;
        this.state.lockReason = reason;
        console.warn(`[SessionManager] KILL-SWITCH TRIGGERED: ${reason}`);
        this.notify();
    }

    private calculateImpact(set: ExerciseSet): number {
        // Impact = (Weight/10 * Reps/5) * (1 + Pain/10)
        const weightFactor = set.weight > 0 ? set.weight / 10 : 1;
        const repsFactor = set.reps > 0 ? set.reps / 5 : 1;
        const impact = weightFactor * repsFactor * (1 + set.painLevel / 10);
        return Math.round(impact);
    }

    public getSessionStats(): SessionState {
        return { ...this.state };
    }

    public endSession(): void {
        this.state.isLocked = true;
        this.state.lockReason = "SESSION_COMPLETED";
        console.log("[SessionManager] Session Ended.");
    }
}

export const sessionManagerInstance = SessionManager.getInstance();
