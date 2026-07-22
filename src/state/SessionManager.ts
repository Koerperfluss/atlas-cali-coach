// src/state/SessionManager.ts


import { ZNSManager, CNSState } from '../core/ZNSManager';

export interface ExerciseSet {
  id: string;
  exerciseId: string;
  reps: number;
  weight: number;
  tut: number;
  intensity: number;
  painLevel: number;
}

export interface CurrentWorkoutState {
  isActive: boolean;
  currentExercise: any | null;
  sessionLogs: Array<{
    exerciseName: string;
    inputs: Record<string, any>;
    timestamp: Date;
    znsScore?: number; 
    cnsState?: CNSState;
  }>;
  exerciseVolume: Record<string, number>; // exerciseId -> completed sets
  isLoading: boolean;
  sets: ExerciseSet[];
}

const DEFAULT_STATE: CurrentWorkoutState = {
  isActive: false,
  currentExercise: null,
  sessionLogs: [],
  exerciseVolume: {},
  isLoading: false,
  sets: [],
};

/**
 * 12-Set Logic Constraints:
 * - SKILL exercises: Max 6 sets for optimal neural patterning.
 * - STRENGTH exercises: Max 12 sets for volume threshold.
 */
const VOLUME_LIMITS = {
    SKILL: 6,
    STRENGTH: 12,
    ENDURANCE: 15
};

export class SessionManager {
  private _state: CurrentWorkoutState = DEFAULT_STATE;

  public getState(): Readonly<CurrentWorkoutState> {
    return this._state;
  }

  public initializeSession(firstExercise: any) {
    if (!firstExercise || firstExercise.id === 'none') return false;
    this._state = {
      isActive: true,
      currentExercise: firstExercise,
      sessionLogs: [],
      exerciseVolume: {},
      isLoading: false,
      sets: [],
    };
    ZNSManager.resetScore();
    console.log(`[SessionManager] Session Initialized for: ${firstExercise.name}`);
    return true;
  }

  public logSet(set: ExerciseSet): { status: 'NORMAL' | 'WARNING' | 'STOP', message: string } {
    if (!this._state.isActive) return { status: 'NORMAL', message: 'No active session' };

    const exerciseId = set.exerciseId;
    const currentVolume = (this._state.exerciseVolume[exerciseId] || 0) + 1;
    const exerciseType = (this._state.currentExercise?.type || 'STRENGTH').toUpperCase() as keyof typeof VOLUME_LIMITS;
    const limit = VOLUME_LIMITS[exerciseType] || 12;

    const znsImpact = this.calculateSetZns(set);
    ZNSManager.updateScore(znsImpact);
    
    const lastPeak = new Date(Date.now() - (48 * 60 * 60 * 1000)); // Mock peak 48h ago
    const cnsState = ZNSManager.calculateCurrentState(lastPeak, znsImpact / 10);

    this._state = {
      ...this._state,
      sets: [...this._state.sets, set],
      exerciseVolume: { ...this._state.exerciseVolume, [exerciseId]: currentVolume },
      sessionLogs: [...this._state.sessionLogs, {
        exerciseName: set.exerciseId,
        inputs: { reps: set.reps, weight: set.weight },
        timestamp: new Date(),
        znsScore: znsImpact,
        cnsState: cnsState
      }]
    };

    if (cnsState === CNSState.OVERLOAD || cnsState === CNSState.CRITICAL) {
        return { status: 'STOP', message: `CRITICAL CNS FATIGUE: Status ${cnsState}. Stop set immediately.` };
    }

    if (currentVolume >= limit) {
        return { status: 'WARNING', message: `VOLUME LIMIT: ${limit} sets reached for ${exerciseType}. Adaptation plateau risk.` };
    }

    if (set.painLevel > 4) {
        return { status: 'WARNING', message: 'PAIN THRESHOLD: Significant pain detected. Verify biomechanics.' };
    }

    return { status: 'NORMAL', message: `Set logged. CNS Score: ${ZNSManager.getCurrentScore()}` };
  }

  private calculateSetZns(set: ExerciseSet): number {
    const weightFactor = set.weight > 0 ? set.weight / 10 : 1;
    const repsFactor = set.reps > 0 ? set.reps / 5 : 1;
    const impact = weightFactor * repsFactor * (1 + set.painLevel / 10);
    return Math.round(impact);
  }

  public endSession() {
      this._state = { ...DEFAULT_STATE, isActive: false };
      console.log("[SessionManager] Session Ended.");
  }
}

export const sessionManagerInstance = new SessionManager();