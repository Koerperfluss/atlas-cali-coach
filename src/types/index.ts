export type ExerciseType = 'skill' | 'weighted' | 'bodyweight' | 'cardio' | 'mobility';

export interface Exercise {
    id: string;
    name: string;
    type: ExerciseType;
    defaultSets: number;
    defaultReps?: number;
    defaultDuration?: number; // in seconds
    defaultRest: number; // in seconds
    description?: string;
}

export interface WorkoutSet {
    id: string;
    reps?: number;
    duration?: number; // in seconds
    weight?: number; // in kg
    rpe: number;
    completed: boolean;
}

export interface WorkoutExercise {
    exerciseId: string;
    sets: WorkoutSet[];
    notes?: string;
}

export interface WorkoutSession {
    id: string;
    date: string; // ISO string
    planId: string;
    exercises: WorkoutExercise[];
    duration: number; // in minutes
    notes?: string;
}

export interface PlanDay {
    id: string;
    name: string;
    focus: string;
    exercises: {
        exerciseId: string;
        sets: number;
        reps?: string; // Display string like "5-8"
        duration?: string; // Display string like "10s"
        rest: number;
        rpe: string;
        note?: string;
    }[];
}

export interface TrainingPlan {
    id: string;
    name: string;
    description: string;
    days: PlanDay[];
}

export interface UserProfile {
    name: string;
    weight: number;
    height: number;
    level: string;
    selectedPlanId: string;
    records: {
        [exerciseId: string]: {
            maxWeight?: number;
            maxDuration?: number;
            date: string;
        };
    };
}

export type BandLevel = 'none' | 'yellow' | 'red' | 'black' | 'purple';

export interface SkillProgression {
    skillId: 'planche' | 'front-lever';
    level: string; // e.g., '90-degree', 'half-lay'
    currentBand: BandLevel;
    sessionsClean: number; // Counter für Gate-Check
}
