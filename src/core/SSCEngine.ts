
/**
 * SSCEngine - Time Under Tension and Elastic Energy Analysis
 */

export interface SSCMetrics {
    tut: number;           // Total Time Under Tension in seconds
    prilepinScore: number; // 0-100 range (100 = Perfect Sweetspot)
    isWithinSweetspot: boolean;
}

export class SSCEngine {
    /**
     * Parses tempo (e.g., "3-0-1-0") and intensity to calculate SSC efficiency.
     */
    static analyzeSet(tempo: string, weight: number, oneRM: number, reps: number): SSCMetrics {
        const parts = tempo.split('-').map(Number);
        const tutPerRep = parts.reduce((a, b) => a + b, 0);
        const totalTut = tutPerRep * reps;

        const intensity = (weight / oneRM) * 100;
        
        // Prilepin Sweetspot: 60-70% of max hold/intensity for optimal neural adaptation
        const isWithinSweetspot = intensity >= 60 && intensity <= 70;
        const prilepinScore = isWithinSweetspot ? 100 : (100 - Math.abs(65 - intensity) * 2);

        return {
            tut: totalTut,
            prilepinScore: Math.max(0, Math.min(100, prilepinScore)),
            isWithinSweetspot
        };
    }
}
