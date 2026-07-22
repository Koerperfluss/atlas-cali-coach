import type { Exercise } from '../types';

export const exercises: Exercise[] = [
    // BLOCK 0: Warm-up & Psoas
    { id: 'foam-roll-ql', name: 'Foam Roll QL + Adduktoren', type: 'mobility', defaultSets: 1, defaultRest: 0, description: 'Mechanische Entkopplung der LWS-Bremse. 2 min/Seite.' },
    { id: 'glute-bridge-iso', name: 'Glute Bridge Isometrics', type: 'mobility', defaultSets: 1, defaultRest: 0, description: 'Reziproke Hemmung M. iliopsoas. 2x20 Sek.' },
    { id: 'dead-bug-slow', name: 'Slow Dead Bugs (Short Lever)', type: 'mobility', defaultSets: 1, defaultRest: 0, description: 'TVA-Bahnung ohne Psoas-Zug. 2x6/Seite.' },
    { id: 'scap-leans', name: 'Scap-Pulls + Planche Leans', type: 'mobility', defaultSets: 1, defaultRest: 0, description: 'Gelenkschmiere & Protraktion-Check. 2x8.' },
    
    // BLOCK 1+2: Skill (Top + Back-off)
    { id: 'planche-hold', name: 'Planche Hold (Top-Set)', type: 'skill', defaultSets: 1, defaultRest: 180, description: 'Unassisted. Handstand-Entry. PPT zwingend. RPE 10.' },
    { id: 'planche-555', name: 'Planche 5/5/5 (Back-Off)', type: 'skill', defaultSets: 1, defaultRest: 150, description: 'Band-Assisted. 5s ecc / 5s ISO / 5s ablassen. RPE 10 TUT.' },
    { id: 'fl-hold', name: 'Front Lever Hold (Top-Set)', type: 'skill', defaultSets: 1, defaultRest: 180, description: 'Unassisted. Inverted-Entry. Lat+Core+Glutes. RPE 10.' },
    { id: 'fl-555', name: 'Front Lever 5/5/5 (Back-Off)', type: 'skill', defaultSets: 1, defaultRest: 150, description: 'Band-Assisted. 5s ecc / 5s ISO / 5s ablassen. RPE 10 TUT.' },

    // BLOCK 3-6: Compounds
    { id: 'weighted-dips', name: 'Weighted Dips / HSPU-Prog.', type: 'weighted', defaultSets: 2, defaultRest: 180, description: '5-8 Reps +20kg. RIR 1. Schultern tief.' },
    { id: 'weighted-pullups', name: 'Weighted Pull-ups', type: 'weighted', defaultSets: 2, defaultRest: 180, description: '5-8 Reps +20kg. RIR 1. Explosiv.' },
    { id: 'pseudo-pushups', name: 'Pseudo Planche Push-up', type: 'bodyweight', defaultSets: 2, defaultRest: 120, description: 'Max Reps + 3-5 Partials bis Failure. RIR 0.' },
    { id: 'tuck-fl-rows', name: 'Tuck FL Rows / BW Rows', type: 'bodyweight', defaultSets: 2, defaultRest: 120, description: 'Max Reps + 3-5 Partials bis Failure. RIR 0.' },

    // BLOCK B: Posterior Chain (Samstag)
    { id: 'hip-thrust', name: 'Hip Thrust (gewichtet)', type: 'weighted', defaultSets: 2, defaultRest: 120, description: '6-8 Reps. Explosive Hüfte. Glute squeeze.' },
    { id: 'rdl-hamstring', name: 'Romanian Deadlift (RDL)', type: 'weighted', defaultSets: 2, defaultRest: 120, description: '6-8 Reps. Lange Exzentrik. Hamstring Stretch-Load.' },
    { id: 'bulgarian-split', name: 'Bulgarian Split Squat', type: 'bodyweight', defaultSets: 2, defaultRest: 90, description: '6-8 Reps/Seite. Rumpf leicht vor. Glute focus.' },
    { id: 'nordic-curl-neg', name: 'Nordic Curl Negativ', type: 'skill', defaultSets: 2, defaultRest: 120, description: '5 Reps. 4s eccentric control. Hüfte gestreckt.' },
    { id: 'banded-abduction', name: 'Banded Hip Abduction', type: 'mobility', defaultSets: 2, defaultRest: 60, description: 'Max Reps. QL-Entlastung. Seitenstabilität.' },
    { id: 'pallof-press', name: 'Band Pallof Press', type: 'mobility', defaultSets: 2, defaultRest: 60, description: '12/Seite. Anti-Rotation. LWS Stabilisation.' }
];
