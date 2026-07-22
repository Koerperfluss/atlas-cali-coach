
export interface AnalysisEntry {
    sessionId: string;
    exerciseId: string;
    timestamp: Date;
    videoUrl: string;
    formScore: number;
    coachFeedback: string;
    biomechanicMarkers: any;
}

export class AnalysisVault {
    static async saveAnalysis(entry: AnalysisEntry) {
        console.log(`Saving analysis for ${entry.exerciseId} la la la...`);
    }
    static async getProgressSerie(_exerciseId: string) {
        return []; 
    }
}
