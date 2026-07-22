export type ExerciseCategory = 'SKILL' | 'WEIGHTED' | 'WARMUP' | 'ABS_LEGS' | 'RECOVERY' | 'SPECIAL';

export interface UserProfile {
  name: string;
  weight: number;
  height: number;
  level: string;
  selectedPlanId: string;
  records: Record<string, any>;
}

export type ExerciseType = 'SKILL' | 'STRENGTH' | 'HYPERTROPHY' | 'MOBILITY' | 'ISOMETRIC' | 'CONCENTRIC' | 'ECCENTRIC' | 'RECOVERY' | 'CARDIO';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  type: ExerciseType;
  muscle_focus: string[];
  default_sets: number;
  default_reps_or_hold: string;
  default_rpe: number;
  rest_seconds: number;
  technique_cues: string[];
  form_checkpoints: string[];
  progression_to?: string;
  video_url?: string;
  local_video_path?: string;
  is_555_system?: boolean;
  lever_percent?: number;
}

export interface TrainingBlock {
  name: string;
  order: number;
  exercises: BlockExercise[];
}

export interface BlockExercise {
  exercise_id: string;
  order: number;
  override_sets?: number;
  override_reps?: string;
  override_rpe?: number;
  day_specific_cues?: string[];
  optional?: boolean;
  condition?: string;
  // Fields for 12-Set Protocol
  rest?: number;
  duration?: string;
  note?: string;
  sets?: number;
  reps?: string;
  rpe?: string;
}

export interface TrainingDay {
  id: string;
  name: string;
  day_of_week: string;
  type: 'TRAINING' | 'ACTIVE_RECOVERY' | 'REST' | 'FLOW';
  gate_check_required: boolean;
  blocks: TrainingBlock[];
}

export interface TrainingPlan {
  id: string;
  name: string;
  description: string;
  days: TrainingDay[];
}

export interface GateCheck {
  fit: boolean;
  ql_free: boolean;
  tape_ok: boolean;
  sleep_hours?: number;
  sleep_quality?: 'POOR' | 'AVERAGE' | 'GOOD';
  cns_ready?: boolean;
  stress_level?: number; // 1-10
  nutrition_target_met?: boolean;
  cardio_done?: boolean;
  notes?: string;
}

export interface VideoMetadata {
  id: string;
  url: string;
  thumbnail_url?: string;
  duration_seconds: number;
  timestamp: number;
  exercise_id: string;
  set_number: number;
  status: 'UPLOADED' | 'ANALYSING' | 'COMPLETED' | 'FAILED';
}

export interface SetLog {
  exercise_id: string;
  set_number: number;
  reps_or_hold: string | number;
  weight?: number;
  rpe: number;
  target_rpe?: number; // Added for Meso-Cycle
  notes?: string;
  video_upload_id?: string;
  video_metadata?: VideoMetadata; // Added for Vision AI
  band_id?: string; // e.g. 'RED', 'BLACK', 'PURPLE', 'GREEN'
}

export interface WorkoutSession {
  id: string;
  date: string;
  training_day_id: string;
  day_id?: string; // Backward compatibility
  gate_check: GateCheck;
  exercises: SetLog[];
  notes?: string;
  duration_seconds?: number;
  bodyweight_at_session?: string;
  total_tut: number;
  avg_rpe: number;
  xp_earned: number;
  ai_feedback: string;
  uploads: any[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "coach";
  text: string;
  timestamp: number;
  chips?: string[];
  videoUrl?: string;
}

export interface VisionAnalysis {
  skillIdentified: string;
  overallAssessment: string;
  chainCheckpoints: {
    joint: string;
    status: 'ok' | 'warning' | 'fail';
    observation: string;
    ideal: string;
    correction: string | null;
  }[];
  weakLinks: string[];
  compensationPatterns: string[];
  prioritizedCorrections: {
    priority: number;
    correction: string;
    drill: string;
    rationale: string;
  }[];
  progressionRecommendation: string;
  timestamp?: number;
  imageUrl?: string;
}

export interface FormAnalysis {
  exercise: string;
  checkpoints: {
    name: string;
    status: 'OK' | 'WARNING' | 'FAIL';
    feedback: string;
  }[];
  overall_score: number;
  recommendations: string[];
}

export interface SkillStatus {
  skill_name: string;
  current_progression: string;
  max_hold: number;
  goal_hold: number;
  progress_percent: number;
  level_in_tree: number;
}

export interface WeightedStatus {
  exercise: string;
  current_weight: number;
  peak_weight: number;
  estimated_1rm: number;
}

export interface HealthStatus {
  ql_pain: number;
  psoas_status: 'OK' | 'TIGHT' | 'RECOVERY';
  gate_check_active: boolean;
  current_phase: string;
  injuries: string[];
}

export interface PeriodizationState {
  currentWeek: number;
  currentPhase: 'ACCUMULATION' | 'INTENSIFICATION' | 'REALIZATION' | 'DELOAD';
  blockNumber: number;
  targetRpeBase: number; // Base RPE for the week
  isDeload: boolean;
}

export interface AthleteProfile {
  name: string;
  bodyweight_kg: number;
  level: number;
  xp: number;
  title: string;
  achievements: string[];
  skill_status: SkillStatus[]; // Keep original
  weighted_status: WeightedStatus[]; // Keep original
  health: HealthStatus; // Keep original
  periodization: PeriodizationState; // Keep original
  
  // Fields used by ProfilTab
  skills: {
    name: string;
    percent: number;
    detail: string;
  }[];
  experience: string;
  frequency: string;
  qlStatus: string;
  psoasStatus: string;
  gateCheck: boolean;
  pullUp1rm: string;
  pullUp1rmReduced: string;
  dip1rm: string;
  dip1rmReduced: string;
  phase: string;
  volume: string;
  deload: string;
  
  // NEW: Deep Bio Data for ATLAS Intelligence
  deepBioData: {
    recoveryRate: number; // 1-10
    injuryHistory: string[];
    preferredTrainingTime: string;
    equipmentAccess: string[];
    appleHealthSynced: boolean;
    lastCnsScore?: number;
    stress_level?: number;
    kfa_percent?: number; // Body Fat Percentage
    daily_calories_target?: number;
    protein_target_g?: number;
    cardio_sessions_per_week?: number;
    current_cardio_minutes?: number;
    // ONBOARDING DATA
    available_days_per_week?: number;
    session_duration_minutes?: number;
    training_goal?: string;
    preferred_cardio_type?: string;
  };
  selectedPlanId: string;
}

// BACKWARD COMPATIBILITY
export type TrainingSession = WorkoutSession;

/* eslint-disable no-unused-vars */
export interface AppState {
  apiKey: string;
  setApiKey: (_: string) => void;
  activeTab: number;
  setActiveTab: (_: number) => void;
  trainingDays: TrainingDay[];
  setTrainingDays: (_: TrainingDay[]) => void;
  availablePlans: TrainingPlan[];
  exerciseLibrary: Exercise[];
  activeDayIndex: number;
  setActiveDayIndex: (_: number) => void;
  sessions: WorkoutSession[];
  addSession: (_: WorkoutSession) => void;
  bodyWeight: string;
  setBodyWeight: (_: string) => void;
  timerRunning: boolean;
  setTimerRunning: (_: boolean) => void;
  timerSeconds: number;
  setTimerSeconds: (_: number) => void;
  timerDuration: number;
  setTimerDuration: (_: number) => void;
  sessionStartTime: number | null;
  setSessionStartTime: (_: number | null) => void;
  sessionElapsed: number;
  setSessionElapsed: (_: number) => void;
  lastAnalysis: VisionAnalysis | null;
  setLastAnalysis: (_: VisionAnalysis | null) => void;
  chatHistory: ChatMessage[];
  addChatMessage: (_: ChatMessage) => void;
  clearChat: () => void;
  profile: AthleteProfile;
  setProfile: (_: AthleteProfile) => void;
  addXP: (xp: number) => void;
  agentPhase: "assess" | "param" | "plan" | "regulate" | "review";
  setAgentPhase: (_: "assess" | "param" | "plan" | "regulate" | "review") => void;
  currentBlock: PeriodizationState;
  setCurrentBlock: (_: PeriodizationState) => void;
  weekInCycle: number;
  setWeekInCycle: (w: number) => void;
  advanceWeek: () => void;
  updateGateCheck: (gc: Partial<GateCheck>) => void; // New helper
  currentGateCheck: GateCheck; // New helper
  isOutdoorMode: boolean;
  setIsOutdoorMode: (v: boolean) => void;
}
/* eslint-enable no-unused-vars */
