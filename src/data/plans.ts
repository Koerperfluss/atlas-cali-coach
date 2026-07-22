import type { TrainingPlan } from '../types';

export const plans: TrainingPlan[] = [
    {
        id: 'master-protocol-v92',
        name: 'ATLAS Master Protocol V9.2',
        description: '12-Set Dual-Skill System. 2x pro Woche. Psoas-Inhibition inkl.',
        days: [
            {
                id: 'skill-mainframe',
                name: 'Mo/Do: Dual-Skill Mainframe',
                focus: 'Skill Push/Pull + Strength Foundation',
                exercises: [
                    { exerciseId: 'foam-roll-ql', sets: 1, rest: 0, rpe: '4', note: 'Warm-up Block 0' },
                    { exerciseId: 'glute-bridge-iso', sets: 1, rest: 0, rpe: '5', note: 'Warm-up Block 0' },
                    { exerciseId: 'dead-bug-slow', sets: 1, rest: 0, rpe: '5', note: 'Warm-up Block 0' },
                    { exerciseId: 'scap-leans', sets: 1, rest: 0, rpe: '5', note: 'Warm-up Block 0' },
                    { exerciseId: 'planche-hold', sets: 1, rest: 180, rpe: '10', note: 'BLOCK 1: Top-Set' },
                    { exerciseId: 'planche-555', sets: 1, rest: 150, rpe: '10', note: 'BLOCK 1: Back-Off' },
                    { exerciseId: 'fl-hold', sets: 1, rest: 180, rpe: '10', note: 'BLOCK 2: Top-Set' },
                    { exerciseId: 'fl-555', sets: 1, rest: 150, rpe: '10', note: 'BLOCK 2: Back-Off' },
                    { exerciseId: 'weighted-dips', sets: 2, rest: 180, rpe: '9', note: 'BLOCK 3: Vertikal Push' },
                    { exerciseId: 'weighted-pullups', sets: 2, rest: 180, rpe: '9', note: 'BLOCK 4: Vertikal Pull' },
                    { exerciseId: 'pseudo-pushups', sets: 2, rest: 120, rpe: '10', note: 'BLOCK 5: Horiz Push' },
                    { exerciseId: 'tuck-fl-rows', sets: 2, rest: 120, rpe: '10', note: 'BLOCK 6: Horiz Pull' }
                ]
            },
            {
                id: 'counter-session',
                name: 'Sa: Konter-Tag (Posterior)',
                focus: 'Psoas-Recovery & Symmetrie',
                exercises: [
                    { exerciseId: 'foam-roll-ql', sets: 1, rest: 0, rpe: '4', note: 'Release' },
                    { exerciseId: 'psoas-reset', sets: 2, rest: 0, rpe: '4', note: 'Inhibition' },
                    { exerciseId: 'hip-thrust', sets: 2, rest: 120, rpe: '9', note: 'Block B 1' },
                    { exerciseId: 'rdl-hamstring', sets: 2, rest: 120, rpe: '9', note: 'Block B 2' },
                    { exerciseId: 'bulgarian-split', sets: 2, rest: 90, rpe: '9', note: 'Block B 3' },
                    { exerciseId: 'nordic-curl-neg', sets: 2, rest: 120, rpe: '10', note: 'Block B 4' },
                    { exerciseId: 'banded-abduction', sets: 2, rest: 60, rpe: '8', note: 'Block B 5' },
                    { exerciseId: 'pallof-press', sets: 2, rest: 60, rpe: '8', note: 'Block B 6' }
                ]
            }
        ]
    }
];
