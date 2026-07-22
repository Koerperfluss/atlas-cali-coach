
/**
 * ZNSManager - Core Engine for Neural Strain and Recovery
 * Controls the 72h recovery windows and CNS load categories.
 */

export enum CNSState {
    RECOVERED = 'RECOVERED',     // Green: Ready for Peak
    RECOVERING = 'RECOVERING',   // Yellow: Skill work only
    STRAINED = 'STRAINED',       // Orange: High fatigue, risk of form break
    CRITICAL = 'CRITICAL',       // Red: High risk of injury
    OVERLOAD = 'OVERLOAD'        // Red: Immediate Kill-Switch triggered
}

export class ZNSManager {
    private static readonly RECOVERY_WINDOW = 72; // Hours
    private static currentScore: number = 100;

    public static getCurrentScore(): number {
        return this.currentScore;
    }

    public static updateScore(impact: number): void {
        // This is a simplified degradation. A real model would be more complex,
        // involving recovery over time.
        this.currentScore -= impact;
        if (this.currentScore < 0) this.currentScore = 0;
    }
    
    public static resetScore(): void {
        this.currentScore = 100;
    }

    /**
     * Calculates current CNS state based on the last high-intensity peak.
     */
    static calculateCurrentState(lastPeakDate: Date, currentLoad: number): CNSState {
        const now = new Date();
        const diffHours = (now.getTime() - lastPeakDate.getTime()) / (1000 * 60 * 60);

        if (this.currentScore < 20) return CNSState.OVERLOAD;
        if (this.currentScore < 40) return CNSState.CRITICAL;
        if (diffHours < 48 && currentLoad > 6) return CNSState.STRAINED;
        if (diffHours < this.RECOVERY_WINDOW) return CNSState.RECOVERING;
        
        return CNSState.RECOVERED;
    }

    /**
     * Determines if a "Kill-Switch" should be active based on neural fatigue.
     */
    static checkKillSwitch(state: CNSState, currentRepForm: number): boolean {
        if (state === CNSState.CRITICAL && currentRepForm < 0.8) return true;
        if (state === CNSState.STRAINED && currentRepForm < 0.6) return true;
        return false;
    }

    /**
     * GTG (Grease the Groove) Logic
     * Neural efficiency optimization without exhaustion.
     */
    static getGTGRecommendation(maxReps: number) {
        return {
            intensityRange: [0.4, 0.6], // 40-60% of max capacity
            repsPerSet: Math.floor(maxReps * 0.5),
            dailyVolumeTarget: Math.floor(maxReps * 0.7),
            restMinimum: 15, // minutes
            idealRest: "1-3 hours"
        };
    }
}
