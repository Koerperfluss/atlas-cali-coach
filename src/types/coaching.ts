export interface CoachingExerciseSet {
  reps?: number;
  weight?: number;      // kg
  durationSec?: number; // for timed sets
  rpe?: number;         // Rate of Perceived Exertion 1–10
  rir?: number;         // Reps in Reserve 0–5
  completed: boolean;
}

export interface TrainingExercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;   // e.g. "8–12" or "30s"
  restSec?: number;
  sets: CoachingExerciseSet[];
  notes?: string;
}

export interface TrainingSession {
  id: string;
  date: string;         // ISO date
  title: string;
  exercises: TrainingExercise[];
  overallRPE?: number;
  durationMin?: number;
  notes?: string;
  aiAnalysis?: string;
}

export interface WeeklyTrainingDay {
  dayName: string;      // "Montag", "Dienstag", etc.
  focus: string;        // e.g. "Unterkörper – Kraft"
  exercises: { name: string; sets: string; reps: string; rest?: string; notes?: string }[];
  isRestDay?: boolean;
}

export interface WeeklyPlan {
  id: string;
  weekStart: string;    // ISO date
  days: WeeklyTrainingDay[];
  goals: string[];
  aiNotes?: string;
}

export interface CoachMessage {
  id: string;
  text: string;
  sender: 'user' | 'coach';
  timestamp: string;
  mediaAttachment?: {
    type: 'image' | 'video';
    previewUrl: string;
    mimeType: string;
    analysis?: string;
  };
  grounding?: { title: string; uri: string }[];
}
