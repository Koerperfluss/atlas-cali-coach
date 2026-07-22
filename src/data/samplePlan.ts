
export const samplePlan = {
    id: 'plan-1',
    name: 'Atlas High Performance - Week 1',
    days: [
        {
            id: 'day-1',
            name: 'Pull - Neural Power',
            blocks: [
                {
                    name: 'Skill Phase',
                    exercises: [
                        { exercise_id: 'muscleup', reps: '3-5', rpe: 8 },
                        { exercise_id: 'planche', duration: '10s', rpe: 7 }
                    ]
                },
                {
                    name: 'Strength Phase',
                    exercises: [
                        { exercise_id: 'weighted-pullup', reps: '5-8', rpe: 9 }
                    ]
                }
            ]
        },
        {
            id: 'day-2',
            name: 'Push - Dynamic Effort',
            blocks: [
                {
                    name: 'Main Lifts',
                    exercises: [
                        { exercise_id: 'dips', reps: '8-12', rpe: 7 }
                    ]
                }
            ]
        }
    ]
};
