export interface Exercise {
    id: string;
    name: string;
    factor: number;
    type: 'Strength' | 'Skill' | 'Endurance';
    zns_impact_multiplier: number;
    markers?: {
        muscleGroup: string;
        primaryMarkers: string[];
        criticalFailurePoints: string[];
    };
}

export class ExerciseDB {
    static async getAllExercises(): Promise<Exercise[]> {
        try {
            const data = await import('../data/exercises');
            return data.exercises as any;
        } catch (e) {
            console.error("ExerciseDB Import Error:", e);
            return [];
        }
    }

    static async getExercise(id: string): Promise<Exercise | undefined> {
        const exercises = await this.getAllExercises();
        return exercises.find(ex => ex.id === id);
    }
}
