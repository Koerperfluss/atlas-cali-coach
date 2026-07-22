/**
 * ZNS (Zero Neural Strain) & SSC (Specific Strength Capacity) Engines
 * Commercial Grade High-Precision Training Logic
 */

export type ZNSStatus = 'RECOVERED' | 'RECOVERING' | 'STRAINED' | 'CRITICAL';

export interface ZNSMetrics {
  currentStrain: number; // 0 to 100
  recoveryWindowHours: number;
  status: ZNSStatus;
  nextAvailablePeak: Date;
}

export interface SSCInput {
  weight: number;
  reps: number;
  tempo: string; // "e.g. 3-0-1-0"
  rm: number; // Estimated 1RM
}

export interface SSCResult {
  calculated1RM: number;
  intensityPercentage: number;
  volumeLoad: number;
  tut: number; // Total Under Tension (seconds)
  prilepinScore: number; // % of Prilepin sweetspot
}

/**
 * ZNS Engine: Manages systemic neural fatigue and recovery windows.
 * Based on the 72h Recovery rule.
 */
export class ZNSEngine {
  private static readonly RECOVERY_WINDOW_MS = 72 * 60 * 60 * 1000;
  private static readonly STRAIN_THRESHOLD = 80;

  /**
   * Calculates the current neural strain based on a previous peak event.
   * @param lastPeakDate Date of the last high-intensity session
   * @param intensity Intensity of the session (0-1)
   */
  static calculateStrain(lastPeakDate: Date, intensity: number): ZNSMetrics {
    const now = new Date();
    const elapsedMs = now.getTime() - lastPeakDate.getTime();
    const recoveryProgress = Math.min(1, elapsedMs / this.RECOVERY_WINDOW_MS);
    
    // Strain decays linearly over 72h, weighted by initial intensity
    const currentStrain = Math.max(0, (intensity * 100) * (1 - recoveryProgress));
    
    let status: ZNSStatus = 'RECOVERED';
    if (currentStrain > this.STRAIN_THRESHOLD) status = 'CRITICAL';
    else if (currentStrain > 40) status = 'STRAINED';
    else if (currentStrain > 0) status = 'RECOVERING';

    return {
      currentStrain,
      recoveryWindowHours: 72,
      status,
      nextAvailablePeak: new Date(lastPeakDate.getTime() + this.RECOVERY_WINDOW_MS),
    };
  }
}

/**
 * SSC Engine: Specific Strength Capacity and TUT Analysis.
 * Handles Prilepin's Chart analysis and TUT (Time Under Tension).
 */
export class SSCEngine {
  /**
   * Parses tempo string (e.g., "3-0-1-0") and calculates TUT for a set.
   * Format: Eccentric - Isometric (bottom) - Concentric - Isometric (top)
   */
  static calculateTUT(tempo: string, reps: number): number {
    const parts = tempo.split('-').map(Number);
    if (parts.length !== 4) throw new Error('Invalid tempo format. Expected "e-i-c-i"');
    const secondsPerRep = parts.reduce((acc, val) => acc + val, 0);
    return secondsPerRep * reps;
  }

  /**
   * Calculates SSC results based on load and volume.
   * Checks against Prilepin Sweetspot (60-70% of max volume for strength).
   */
  static calculateMetrics(input: SSCInput): SSCResult {
    const { weight, reps, tempo, rm } = input;
    
    // Epley Formula for estimated 1RM if rm is not provided or to validate
    const calculated1RM = rm || weight * (1 + reps / 30);
    const intensityPercentage = (weight / calculated1RM) * 100;
    const volumeLoad = weight * reps;
    const tut = this.calculateTUT(tempo, reps);

    // Prilepin Analysis:
    // Strength sweetspot typically: 2-6 reps, 3-5 sets.
    // Here we calculate "Prilepin Score" as a ratio of current effort vs optimal volume zones.
    // For simplified engine: Score = (reps/optimalReps) * (intensity/optimalIntensity)
    const optimalReps = 4; 
    const optimalIntensity = 80; 
    const prilepinScore = (reps / optimalReps) * (intensityPercentage / optimalIntensity) * 100;

    return {
      calculated1RM,
      intensityPercentage,
      volumeLoad,
      tut,
      prilepinScore,
    };
  }
}
