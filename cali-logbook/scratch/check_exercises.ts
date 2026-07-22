import { EXERCISE_LIBRARY, defaultTrainingDays } from '../src/context/AppData';
import type { TrainingDay } from '../src/context/AppTypes';

const missingExercises = new Set<string>();

defaultTrainingDays.forEach((day: TrainingDay) => {
    day.blocks.forEach((block) => {
        block.exercises.forEach((ex: any) => {
            const found = EXERCISE_LIBRARY.find(e => e.id === ex.exercise_id);
            if (!found) {
                missingExercises.add(ex.exercise_id);
            }
        });
    });
});

if (missingExercises.size > 0) {
    console.log('Missing exercises:', Array.from(missingExercises));
} else {
    console.log('All exercises in plans are present in exercises.ts');
}
