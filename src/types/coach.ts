export type AgentPhase = "assess" | "param" | "plan" | "regulate" | "review";

export type BlockType = "accumulation" | "intensification" | "realization" | "deload";

export interface SkillHold {
  skill: string;
  progression: string;
  maxTime_seconds: number;
  withBand: boolean;
  bandStrength?: "light" | "medium" | "heavy";
  estimatedNakedMaxHold?: number; // Result of Windsurf coefficient logic
}

export interface Injury {
  area: string;
  severity: number; // 1-10
  limitation: string;
  painFreeWeeks?: number; // For progression milestones
}

export interface AthleteProfile {
  name: string;
  bodyweight_kg: number;
  armspan_cm?: number;
  height_cm?: number;
  trainingAge_years?: number;
  primaryGoals: string[];
  maxHolds: SkillHold[];
  weightedPullUp_kg: number;
  weightedDip_kg: number;
  frequencyPerWeek: number;
  availableEquipment: string[];
  injuries: Injury[];
  currentPhase: "aufbau" | "normal" | "entlastung" | "rehab";
  assessmentDate: string;
  nextReassessment: string;
}

export interface ExerciseFeedback {
  name: string;
  plannedRPE: number;
  actualRPE: number;
  formQuality: "clean" | "breaking" | "failed";
  holdTimes?: number[]; // To track degradation index
  is555?: boolean;
}

export interface SessionFeedback {
  sessionId: string;
  date: string;
  exercises: ExerciseFeedback[];
  sleepQuality: number;
  soreness: number;
  overallFatigue: number;
}

export interface PrilepinResult {
  holdTime_seconds: number;
  sets: number;
  totalTUT_seconds: number;
  restBetweenSets_seconds: number;
  rpe_target: number;
  needsRegression: boolean;
  regressionNote?: string;
  degradationThreshold?: number; // Hold time drop to trigger early set termination
}

export interface PlannedExercise {
  id: string;
  name: string;
  type: "isometric" | "eccentric" | "concentric" | "weighted";
  progression: string;
  sets: number;
  holdTime_seconds?: number;
  reps?: number;
  weight_kg?: number;
  rpe_target: number;
  rest_seconds: number;
  prilepinSource?: string;
}

export interface SessionPlan {
  id: string;
  day: string; // "A" or "B"
  focus: string;
  exercises: PlannedExercise[];
  mobilityBlock: string[];
}

export interface WeeklyPlan {
  block: BlockType;
  weekNumber: number;
  rpeTarget: number;
  sessions: SessionPlan[];
}
