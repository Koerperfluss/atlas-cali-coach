import type { TrainingDay, Exercise, AthleteProfile, TrainingPlan } from "./AppTypes";

export const RESISTANCE_BANDS = [
  { id: "NONE", name: "Kein Band", color: "transparent", assistance: 0 },
  { id: "RED", name: "Rot (Extra-Light)", color: "#ef4444", assistance: 10 },
  { id: "BLACK", name: "Schwarz (Light)", color: "#171717", assistance: 25 },
  { id: "PURPLE", name: "Lila (Medium)", color: "#a855f7", assistance: 40 },
  { id: "GREEN", name: "Grün (Heavy)", color: "#22c55e", assistance: 60 }
];

export const EXERCISE_LIBRARY: Exercise[] = [
  // --- WARM-UP ---
  {
    id: "cardio-light",
    name: "Leichte Cardio (Seilspringen)",
    category: "WARMUP",
    type: "CARDIO",
    muscle_focus: ["Full Body"],
    default_sets: 1,
    default_reps_or_hold: "3-4 min",
    default_rpe: 5,
    rest_seconds: 0,
    technique_cues: ["Durchblutung + Körpertemperatur erhöhen", "HR auf 120-130 bpm"],
    form_checkpoints: ["Lockere Bewegung"]
  },
  {
    id: "shoulder-circles",
    name: "Schulterkreise + Handgelenke",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Shoulders", "Wrists"],
    default_sets: 1,
    default_reps_or_hold: "15-20x",
    default_rpe: 6,
    rest_seconds: 0,
    technique_cues: ["Full ROM", "Keine Kraft aufwenden"],
    form_checkpoints: ["Vorbereitung Schulterbindung"]
  },
  {
    id: "hollow-body-hold",
    name: "Hollow Body Hold",
    category: "WARMUP",
    type: "ISOMETRIC",
    muscle_focus: ["Core", "TVA"],
    default_sets: 2,
    default_reps_or_hold: "25-30s",
    default_rpe: 7,
    rest_seconds: 30,
    technique_cues: ["PPT Vorbereitung", "LWS-Kontakt mit Boden"],
    form_checkpoints: ["Core tight", "Lower back flat"]
  },
  {
    id: "plyo-pushups",
    name: "Plyometrische Movements (Explosive Pushups)",
    category: "WARMUP",
    type: "CONCENTRIC",
    muscle_focus: ["Chest", "Triceps", "CNS"],
    default_sets: 2,
    default_reps_or_hold: "5 Reps",
    default_rpe: 8,
    rest_seconds: 60,
    technique_cues: ["CNS-Priming (PAP)", "Maximal explosiv"],
    form_checkpoints: ["Air time"]
  },
  {
    id: "scapula-pushups",
    name: "Scapula Push-Ups",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Serratus", "Scapula"],
    default_sets: 2,
    default_reps_or_hold: "12-15 Reps",
    default_rpe: 6,
    rest_seconds: 45,
    technique_cues: ["Schulterblatt-Beweglichkeit", "Arme gestreckt lassen"],
    form_checkpoints: ["Full Protraktion"]
  },
  {
    id: "plyo-planche-leans",
    name: "Plyometrische Planche Leans",
    category: "WARMUP",
    type: "CONCENTRIC",
    muscle_focus: ["Shoulders", "CNS"],
    default_sets: 2,
    default_reps_or_hold: "3-5 Reps",
    default_rpe: 8,
    rest_seconds: 60,
    technique_cues: ["Explosiv nach vorne lehnen", "CNS-Priming (PAP)"],
    form_checkpoints: ["Hüftspannung"]
  },
  {
    id: "planche-shrugs",
    name: "Planche Shrugs (Serratus-Aktivierung)",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Serratus", "Shoulders"],
    default_sets: 2,
    default_reps_or_hold: "10 Reps",
    default_rpe: 6,
    rest_seconds: 45,
    technique_cues: ["Scapula-Protraktion + Depression zwingend", "Arme komplett gestreckt lassen"],
    form_checkpoints: ["Volle Range"]
  },
  {
    id: "straddle-compression-lifts",
    name: "Straddle Compression Lifts",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Hip Flexors", "Core"],
    default_sets: 3,
    default_reps_or_hold: "5 Reps",
    default_rpe: 7,
    rest_seconds: 45,
    technique_cues: ["Aktive Hüftflexion", "Becken PPT halten"],
    form_checkpoints: ["Beine gestreckt"]
  },
  {
    id: "scapular-pullups",
    name: "Scapular Pull-Ups (Depression)",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Scapula", "Lat"],
    default_sets: 2,
    default_reps_or_hold: "8 Reps",
    default_rpe: 6,
    rest_seconds: 45,
    technique_cues: ["Schulterblätter nach unten ziehen", "Aktivierung Lat-Engram"],
    form_checkpoints: ["Kein Armbeugen"]
  },
  {
    id: "straight-arm-pulldowns",
    name: "Straight Arm Pulldowns (mit Band)",
    category: "WARMUP",
    type: "CONCENTRIC",
    muscle_focus: ["Lat", "Triceps"],
    default_sets: 2,
    default_reps_or_hold: "10 Reps",
    default_rpe: 7,
    rest_seconds: 60,
    technique_cues: ["Gerader Armzug", "Direkter Carry-Over für Front Lever"],
    form_checkpoints: ["Lat-Kontraktion"]
  },
  {
    id: "hollow-leg-raise-tilt",
    name: "Hollow Leg Raise + Tilt",
    category: "WARMUP",
    type: "ISOMETRIC",
    muscle_focus: ["Core", "TVA"],
    default_sets: 3,
    default_reps_or_hold: "8s Hold",
    default_rpe: 7,
    rest_seconds: 45,
    technique_cues: ["Becken gekippt (PPT)", "Langer Hebel kontrollieren"],
    form_checkpoints: ["Kein Hohlkreuz"]
  },

  // --- SKILL TEST ---
  {
    id: "fl-test",
    name: "Front Lever FULL (Test)",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Lat", "Core"],
    default_sets: 2,
    default_reps_or_hold: "Max",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["Max Effort, CNS frisch", "Full Body Tension"],
    form_checkpoints: ["Straight Line"]
  },
  {
    id: "planche-test",
    name: "Straddle Planche (Test)",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 2,
    default_reps_or_hold: "Max",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["Max Effort, CNS frisch", "Protraktion halten"],
    form_checkpoints: ["Hüfthöhe"]
  },

  // --- SKILL MAIN ---
  {
    id: "fl-half-lay",
    name: "Half-Lay Front Lever",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Lat", "Core"],
    default_sets: 4,
    default_reps_or_hold: "3-4s",
    default_rpe: 8,
    rest_seconds: 120,
    technique_cues: ["Saubere Hüft-Streckung", "60-70% Max-Time"],
    form_checkpoints: ["Straight Line"]
  },
  {
    id: "planche-adv-tuck",
    name: "Advanced Tuck Planche",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 4,
    default_reps_or_hold: "3-4s",
    default_rpe: 8,
    rest_seconds: 120,
    technique_cues: ["Scapula-Protraction", "Serratus aktiv", "60-70% Max-Time"],
    form_checkpoints: ["Hüfthöhe", "Protraktion"]
  },

  // --- WEIGHTED STRENGTH ---
  {
    id: "weighted-dips",
    name: "Weighted Dips",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Chest", "Triceps"],
    default_sets: 5,
    default_reps_or_hold: "5 Reps",
    default_rpe: 8,
    rest_seconds: 120,
    technique_cues: ["80% 1RM", "Saubere Tiefe"],
    form_checkpoints: ["Full Lockout"]
  },
  {
    id: "weighted-pullups",
    name: "Weighted Pull-Ups",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Lat", "Biceps"],
    default_sets: 5,
    default_reps_or_hold: "5 Reps",
    default_rpe: 8,
    rest_seconds: 120,
    technique_cues: ["80% 1RM", "Kinn über Stange"],
    form_checkpoints: ["Full Extension"]
  },

  // --- NEGATIV (ECCENTRIC) ---
  {
    id: "fl-negative",
    name: "FL Negativ (Half→Full)",
    category: "SKILL",
    type: "ECCENTRIC",
    muscle_focus: ["Lat", "Core"],
    default_sets: 3,
    default_reps_or_hold: "1 Rep",
    default_rpe: 9,
    rest_seconds: 150,
    technique_cues: ["5s down / 5s hold / 5s up", "Exzentrisch = +40% Kraft"],
    form_checkpoints: ["Control"],
    is_555_system: true
  },
  {
    id: "planche-negative",
    name: "Planche Negativ (Adv Tuck→Straddle)",
    category: "SKILL",
    type: "ECCENTRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 3,
    default_reps_or_hold: "1 Rep",
    default_rpe: 9,
    rest_seconds: 150,
    technique_cues: ["5s down / 5s hold / 5s up", "Fokus: Straddle-Progression"],
    form_checkpoints: ["Control"],
    is_555_system: true
  },

  // --- BALANCE & CORE ---
  {
    id: "horizontal-rows",
    name: "Horizontal Rows (Ring/TRX)",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Back", "Rear Delts"],
    default_sets: 3,
    default_reps_or_hold: "8-12 Reps",
    default_rpe: 8,
    rest_seconds: 90,
    technique_cues: ["Ausgleich (Push/Pull Balance)", "Scapula-Retraction"],
    form_checkpoints: ["Full Retraction"]
  },
  {
    id: "dragon-flags",
    name: "Dragon Flags (negativ)",
    category: "WEIGHTED",
    type: "ECCENTRIC",
    muscle_focus: ["Core"],
    default_sets: 3,
    default_reps_or_hold: "5x 5s",
    default_rpe: 8,
    rest_seconds: 90,
    technique_cues: ["Fokus: Anti-Extension", "Exzentrisch"],
    form_checkpoints: ["Gerader Körper"]
  },
  {
    id: "bulgarian-split-squats",
    name: "Bulgarian Split Squats",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Quads", "Glutes"],
    default_sets: 3,
    default_reps_or_hold: "8 Reps",
    default_rpe: 7,
    rest_seconds: 60,
    technique_cues: ["Asymmetrische Belastung", "Stabilität"],
    form_checkpoints: ["Knie-Tracking"]
  },
  {
    id: "hollow-arch-rolls",
    name: "Hollow Body → Arch Rolls",
    category: "WARMUP",
    type: "CONCENTRIC",
    muscle_focus: ["Core"],
    default_sets: 3,
    default_reps_or_hold: "10 Reps",
    default_rpe: 7,
    rest_seconds: 60,
    technique_cues: ["Extension + Rotation", "Rumpf-Kontrolle"],
    form_checkpoints: ["Fluid Motion"]
  },
  {
    id: "nordic-curls",
    name: "Nordic Curls (exzentrisch)",
    category: "WEIGHTED",
    type: "ECCENTRIC",
    muscle_focus: ["Hamstrings"],
    default_sets: 3,
    default_reps_or_hold: "5x 5s",
    default_rpe: 8,
    rest_seconds: 90,
    technique_cues: ["Posterior Chain Stabilität", "Anti-Disbalance"],
    form_checkpoints: ["Control"]
  },

  // --- COOLDOWN ---
  {
    id: "cardio-walk",
    name: "Leichte Cardio (Gehen)",
    category: "WARMUP",
    type: "CARDIO",
    muscle_focus: ["Full Body"],
    default_sets: 1,
    default_reps_or_hold: "2-3 min",
    default_rpe: 4,
    rest_seconds: 0,
    technique_cues: ["Lactate Clearance", "HR ~90-100 bpm"],
    form_checkpoints: ["Entspannung"]
  },
  {
    id: "childs-pose",
    name: "Child's Pose + Wrist Stretch",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Shoulders", "Back"],
    default_sets: 2,
    default_reps_or_hold: "30s",
    default_rpe: 4,
    rest_seconds: 0,
    technique_cues: ["Mobilität", "Kein Stretching-Schmerz"],
    form_checkpoints: ["Atmung"]
  },
  {
    id: "reverse-prayer",
    name: "Reverse Prayer Pose + Stretches",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Shoulders", "Chest"],
    default_sets: 2,
    default_reps_or_hold: "45s",
    default_rpe: 4,
    rest_seconds: 0,
    technique_cues: ["Brust + Schulter öffnen", "Planche-Gegenbewegung"],
    form_checkpoints: ["Atmung"]
  },
  {
    id: "breathing-478",
    name: "4-7-8 Atemtechnik",
    category: "WARMUP",
    type: "ISOMETRIC",
    muscle_focus: ["Lungs", "CNS"],
    default_sets: 4,
    default_reps_or_hold: "4/7/8s",
    default_rpe: 4,
    rest_seconds: 0,
    technique_cues: ["Parasympathische Aktivierung", "HRV Recovery"],
    form_checkpoints: ["Fokus"]
  },
  {
    id: "foam-roll-ql",
    name: "Foam Roll QL + Adduktoren",
    category: "RECOVERY",
    type: "MOBILITY",
    muscle_focus: ["Lower Back", "Adductors"],
    default_sets: 1,
    default_reps_or_hold: "2 min/Seite",
    default_rpe: 0,
    rest_seconds: 0,
    technique_cues: ["Mechanische Entkopplung der LWS-Bremse", "Psoas-Zug reduzieren"],
    form_checkpoints: ["Langsame Rollbewegung"]
  },
  {
    id: "psoas-pendel",
    name: "Psoas-Pendel",
    category: "RECOVERY",
    type: "MOBILITY",
    muscle_focus: ["Psoas"],
    default_sets: 1,
    default_reps_or_hold: "1 min/Seite",
    default_rpe: 0,
    rest_seconds: 0,
    technique_cues: ["Hüftbeuger deaktivieren vor Glute-Arbeit"],
    form_checkpoints: ["Becken stabil"]
  },
  {
    id: "thomas-stretch",
    name: "Thomas Stretch (passiv)",
    category: "RECOVERY",
    type: "MOBILITY",
    muscle_focus: ["Psoas", "Quads"],
    default_sets: 1,
    default_reps_or_hold: "2 min/Seite",
    default_rpe: 0,
    rest_seconds: 0,
    technique_cues: ["Psoas auf Länge halten"],
    form_checkpoints: ["LWS am Boden"]
  },
  {
    id: "glute-bridge-iso",
    name: "Glute Bridge Isometrics",
    category: "RECOVERY",
    type: "ISOMETRIC",
    muscle_focus: ["Glutes"],
    default_sets: 3,
    default_reps_or_hold: "20s",
    default_rpe: 5,
    rest_seconds: 30,
    technique_cues: ["Reziproke Hemmung Psoas", "Glute Max einbrennen"],
    form_checkpoints: ["Maximale Kontraktion"]
  },
  {
    id: "banded-clamshells",
    name: "Banded Clamshells",
    category: "RECOVERY",
    type: "CONCENTRIC",
    muscle_focus: ["Glute Med"],
    default_sets: 2,
    default_reps_or_hold: "15/Seite",
    default_rpe: 5,
    rest_seconds: 30,
    technique_cues: ["Glute Med aktivieren", "Hüftstabilität"],
    form_checkpoints: ["Oberkörper ruhig"]
  },
  {
    id: "scap-pulls-planche-leans",
    name: "Scap-Pulls + Planche Leans",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Scapula", "Shoulders"],
    default_sets: 2,
    default_reps_or_hold: "8 Reps",
    default_rpe: 5,
    rest_seconds: 60,
    technique_cues: ["Gelenkschmiere", "Protraktion/Depression-Check"],
    form_checkpoints: ["Arme gestreckt"]
  },
  {
    id: "unassisted-planche-hold",
    name: "Unassisted Planche Hold",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 1,
    default_reps_or_hold: "Max",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["Adv Tuck · Max Hold", "Handstand-Entry"],
    form_checkpoints: ["Hüfthöhe", "Protraktion"]
  },
  {
    id: "unassisted-fl-hold",
    name: "Unassisted FL Hold",
    category: "SKILL",
    type: "ISOMETRIC",
    muscle_focus: ["Lat", "Core"],
    default_sets: 1,
    default_reps_or_hold: "Max",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["Half Lever · Max Hold", "Inverted-Entry"],
    form_checkpoints: ["Straight Line"]
  },
  {
    id: "planche-band-negatives",
    name: "Planche 5/5/5 Band-Negativ",
    category: "SKILL",
    type: "ECCENTRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 1,
    default_reps_or_hold: "15s TUT",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["↓5s → ISO 5s → ablassen 5s", "Kill-Switch Hohlkreuz"],
    form_checkpoints: ["Control"],
    is_555_system: true
  },
  {
    id: "fl-band-negatives",
    name: "FL 5/5/5 Band-Negativ",
    category: "SKILL",
    type: "ECCENTRIC",
    muscle_focus: ["Lat", "Core"],
    default_sets: 1,
    default_reps_or_hold: "15s TUT",
    default_rpe: 10,
    rest_seconds: 180,
    technique_cues: ["↓5s → ISO 5s → ablassen 5s"],
    form_checkpoints: ["Control"],
    is_555_system: true
  },
  {
    id: "hip-thrust-heavy",
    name: "Hip Thrust (gewichtet)",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Glutes"],
    default_sets: 2,
    default_reps_or_hold: "8-10 Reps",
    default_rpe: 9,
    rest_seconds: 120,
    technique_cues: ["Glute Max Prime", "Set 2: 3s ISO oben"],
    form_checkpoints: ["Volle Extension"]
  },
  {
    id: "rdl-heavy",
    name: "Romanian Deadlift (RDL)",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Hamstrings"],
    default_sets: 2,
    default_reps_or_hold: "6-8 Reps",
    default_rpe: 9,
    rest_seconds: 120,
    technique_cues: ["Hamstring Stretch-Load", "Set 2: 3s eccentric"],
    form_checkpoints: ["Rücken neutral"]
  },
  {
    id: "nordic-curl-neg",
    name: "Nordic Curl Negativ",
    category: "WEIGHTED",
    type: "ECCENTRIC",
    muscle_focus: ["Hamstrings"],
    default_sets: 2,
    default_reps_or_hold: "5 Reps",
    default_rpe: 10,
    rest_seconds: 120,
    technique_cues: ["Hamstring Sehne", "4s eccentric control"],
    form_checkpoints: ["Control"]
  },
  {
    id: "banded-hip-abduction",
    name: "Banded Hip Abduction",
    category: "RECOVERY",
    type: "CONCENTRIC",
    muscle_focus: ["Glute Med"],
    default_sets: 2,
    default_reps_or_hold: "Max Reps",
    default_rpe: 10,
    rest_seconds: 60,
    technique_cues: ["Glute Med Isolation", "QL-Entlastung"],
    form_checkpoints: ["Max Reps"]
  },
  {
    id: "pallof-press-band",
    name: "Band Pallof Press",
    category: "RECOVERY",
    type: "ISOMETRIC",
    muscle_focus: ["Core", "QL"],
    default_sets: 2,
    default_reps_or_hold: "12-15 Reps",
    default_rpe: 10,
    rest_seconds: 60,
    technique_cues: ["Anti-Rotation QL-Schutz", "2s Pause"],
    form_checkpoints: ["Körper stabil"]
  },
  {
    id: "breathing-90-90",
    name: "Zwerchfell-Atmung (90/90)",
    category: "RECOVERY",
    type: "MOBILITY",
    muscle_focus: ["Core"],
    default_sets: 1,
    default_reps_or_hold: "2 min",
    default_rpe: 0,
    rest_seconds: 0,
    technique_cues: ["Core-Tonus runter", "ZNS beruhigen"],
    form_checkpoints: ["Bauchatmung"]
  },
  {
    id: "wrist-mobility-advanced",
    name: "Advanced Banded Wrist Prep",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Wrists", "Forearms"],
    default_sets: 2,
    default_reps_or_hold: "15 Reps/Dir",
    default_rpe: 5,
    rest_seconds: 30,
    technique_cues: ["Widerstandsband für Distraktion nutzen", "Fokus auf radiale Abduktion", "Gelenkschmiere maximieren"],
    form_checkpoints: ["Kein Schmerz", "Gleichmäßige Bewegung"]
  },
  {
    id: "banded-straddle-priming",
    name: "Banded Straddle Priming (Heavy)",
    category: "WARMUP",
    type: "ISOMETRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 1,
    default_reps_or_hold: "10-12s",
    default_rpe: 7,
    rest_seconds: 60,
    technique_cues: ["Viel Bandspannung für neuronale Bahnung", "Hüftöffnung aktiv ansteuern", "Protraktion halten"],
    form_checkpoints: ["Straight Line", "Hüftöffnung"]
  },
  {
    id: "pseudo-planche-presses",
    name: "Pseudo Planche Presses",
    category: "SKILL",
    type: "CONCENTRIC",
    muscle_focus: ["Shoulders", "Chest"],
    default_sets: 3,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 8,
    rest_seconds: 120,
    technique_cues: ["Lean -> Hip Elevation", "Arme 100% gestreckt", "Kontrollierte Exzentrik"],
    form_checkpoints: ["No Elbow Bend", "PPT halten"]
  },
  {
    id: "rucked-planche-pushups",
    name: "Rucked Planche Pushups",
    category: "SKILL",
    type: "CONCENTRIC",
    muscle_focus: ["Shoulders", "Chest", "Triceps"],
    default_sets: 3,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 9,
    rest_seconds: 150,
    technique_cues: ["Zusatzgewicht im Planche Lean", "Fokus auf Tiefe + Explosivität", "Ellbogen nah am Körper"],
    form_checkpoints: ["Hohlkreuz vermeiden", "Tiefe"]
  },
  {
    id: "hip-opening-activation",
    name: "Frog-Stretch + Core Activation",
    category: "ABS_LEGS",
    type: "MOBILITY",
    muscle_focus: ["Adductors", "Core"],
    default_sets: 3,
    default_reps_or_hold: "30s Hold",
    default_rpe: 6,
    rest_seconds: 45,
    technique_cues: ["Hüfte öffnen OHNE Bauchspannung zu verlieren", "PPT im Frog Stretch", "Adduktoren aktiv ansteuern"],
    form_checkpoints: ["Core tight", "Hüftwinkel"]
  },
  {
    id: "wrist-mobility-banded",
    name: "Handgelenk-Vorbereitung (mit Band)",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Wrists"],
    default_sets: 2,
    default_reps_or_hold: "15 Reps",
    default_rpe: 5,
    rest_seconds: 30,
    technique_cues: ["Band um das Handgelenk legen", "Leichter Zug nach hinten", "Langsame Kreisbewegungen"],
    form_checkpoints: ["Kein Schmerz", "Gleichmäßige Bewegung"]
  },
  {
    id: "banded-straddle-priming",
    name: "Planche-Aktivierung (mit Band)",
    category: "WARMUP",
    type: "ISOMETRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 2,
    default_reps_or_hold: "10-15s",
    default_rpe: 6,
    rest_seconds: 60,
    technique_cues: ["Viel Unterstützung durch das Band", "Fokus auf die Form (Hintern hoch)", "Beine weit grätschen"],
    form_checkpoints: ["Hüfte auf Schulterhöhe", "Arme komplett gestreckt"]
  },
  {
    id: "rucked-planche-pushups",
    name: "Planche-Liegestütze (mit Rucksack)",
    category: "SKILL",
    type: "CONCENTRIC",
    muscle_focus: ["Shoulders", "Chest"],
    default_sets: 4,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 8,
    rest_seconds: 150,
    technique_cues: ["Rucksack fest schnallen", "Nach vorne lehnen beim Runtergehen", "Ellenbogen nah am Körper"],
    form_checkpoints: ["Gerader Rücken", "Volle Streckung oben"]
  },
  {
    id: "pseudo-planche-presses",
    name: "Planche-Drücken (Hüfte hoch)",
    category: "SKILL",
    type: "CONCENTRIC",
    muscle_focus: ["Shoulders", "Core"],
    default_sets: 4,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 8,
    rest_seconds: 150,
    technique_cues: ["Aus dem Lean die Hüfte kontrolliert hochdrücken", "Kopf bleibt vorne", "Beine bleiben gestreckt"],
    form_checkpoints: ["Kein Hohlkreuz", "Protraktion halten"]
  },
  {
    id: "hip-opening-core-drill",
    name: "Hüft-Öffner + Bauchspannung",
    category: "WEIGHTED",
    type: "MOBILITY",
    muscle_focus: ["Hips", "Core"],
    default_sets: 3,
    default_reps_or_hold: "10 Reps",
    default_rpe: 6,
    rest_seconds: 60,
    technique_cues: ["Hüfte weit öffnen (Grätsche)", "Bauch fest anspannen", "Dabei ruhig weiteratmen"],
    form_checkpoints: ["Beine gestreckt", "Spannung im Unterbauch"]
  },
  {
    id: "weighted-pullups-oliver",
    name: "Klimmzüge (mit Zusatzgewicht)",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Lat", "Biceps"],
    default_sets: 3,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 8,
    rest_seconds: 180,
    technique_cues: ["Gewicht kontrolliert ziehen", "Kinn über die Stange", "Schulterblätter zusammen"],
    form_checkpoints: ["Kein Schwingen", "Volle Range of Motion"]
  },
  {
    id: "weighted-dips-oliver",
    name: "Dips (mit Zusatzgewicht)",
    category: "WEIGHTED",
    type: "CONCENTRIC",
    muscle_focus: ["Triceps", "Chest"],
    default_sets: 3,
    default_reps_or_hold: "5-8 Reps",
    default_rpe: 8,
    rest_seconds: 180,
    technique_cues: ["Kontrolliert ablassen", "Explosiv hochdrücken", "Ellenbogen stabil"],
    form_checkpoints: ["90 Grad Tiefe", "Lockout oben"]
  },
  {
    id: "hip-opening-activation",
    name: "Hüft-Aktivierung (Grätsche)",
    category: "WARMUP",
    type: "MOBILITY",
    muscle_focus: ["Hips"],
    default_sets: 2,
    default_reps_or_hold: "12 Reps",
    default_rpe: 5,
    rest_seconds: 30,
    technique_cues: ["Im Sitzen die Beine weit spreizen", "Oberkörper nach vorne", "Spannung halten"],
    form_checkpoints: ["Rücken gerade"]
  }
];

export const defaultTrainingDays: TrainingDay[] = [
  {
    id: "TAG1",
    name: "TAG 1: Front Lever + Balance",
    day_of_week: "Montag",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "🔵 WARM-UP: Progressive Ramp (10-12m)",
        order: 1,
        exercises: [
          { exercise_id: "cardio-light", order: 1 },
          { exercise_id: "shoulder-circles", order: 2 },
          { exercise_id: "hollow-body-hold", order: 3 },
          { exercise_id: "plyo-pushups", order: 4 }
        ]
      },
      {
        name: "🎯 SKILL-TEST: (Max Hold, CNS frisch)",
        order: 2,
        exercises: [
          { exercise_id: "fl-test", order: 1 }
        ]
      },
      {
        name: "🎯 SKILL-MAIN: (60-70% Max-Time, 12-15m)",
        order: 3,
        exercises: [
          { exercise_id: "fl-half-lay", order: 1 }
        ]
      },
      {
        name: "💪 WEIGHTED PUSH: (5x5 @ 80%, 12m)",
        order: 4,
        exercises: [
          { exercise_id: "weighted-dips", order: 1 }
        ]
      },
      {
        name: "🔻 NEGATIV: (5/5/5 Tempo, 8-10m)",
        order: 5,
        exercises: [
          { exercise_id: "fl-negative", order: 1 }
        ]
      },
      {
        name: "↔️ BALANCE: Horizontal Rows (10-12m)",
        order: 6,
        exercises: [
          { exercise_id: "horizontal-rows", order: 1 }
        ]
      },
      {
        name: "🟢 ABS / CORE: (Volumen, 8m)",
        order: 7,
        exercises: [
          { exercise_id: "dragon-flags", order: 1 },
          { exercise_id: "bulgarian-split-squats", order: 2 }
        ]
      },
      {
        name: "🟣 COOLDOWN: Parasympathische Akt. (5-7m)",
        order: 8,
        exercises: [
          { exercise_id: "cardio-walk", order: 1 },
          { exercise_id: "childs-pose", order: 2 },
          { exercise_id: "breathing-478", order: 3 }
        ]
      }
    ]
  },
  {
    id: "TAG2",
    name: "TAG 2: Planche + Balance",
    day_of_week: "Donnerstag",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "🔵 WARM-UP: Progressive Ramp (10-12m)",
        order: 1,
        exercises: [
          { exercise_id: "cardio-light", order: 1 },
          { exercise_id: "scapula-pushups", order: 2 },
          { exercise_id: "hollow-body-hold", order: 3 },
          { exercise_id: "plyo-planche-leans", order: 4 }
        ]
      },
      {
        name: "🎯 SKILL-TEST: (Max Hold, CNS frisch)",
        order: 2,
        exercises: [
          { exercise_id: "planche-test", order: 1 }
        ]
      },
      {
        name: "🎯 SKILL-MAIN: (60-70% Max-Time, 12-15m)",
        order: 3,
        exercises: [
          { exercise_id: "planche-adv-tuck", order: 1 }
        ]
      },
      {
        name: "💪 WEIGHTED PULL: (5x5 @ 80%, 12m)",
        order: 4,
        exercises: [
          { exercise_id: "weighted-pullups", order: 1 }
        ]
      },
      {
        name: "🔻 NEGATIV: (5/5/5 Tempo, 8-10m)",
        order: 5,
        exercises: [
          { exercise_id: "planche-negative", order: 1 }
        ]
      },
      {
        name: "↔️ BALANCE: Horizontal Rows (10-12m)",
        order: 6,
        exercises: [
          { exercise_id: "horizontal-rows", order: 1 }
        ]
      },
      {
        name: "🟢 ABS / CORE: (Volumen, 8m)",
        order: 7,
        exercises: [
          { exercise_id: "hollow-arch-rolls", order: 1 },
          { exercise_id: "nordic-curls", order: 2 }
        ]
      },
      {
        name: "🟣 COOLDOWN: Parasympathische Akt. (5-7m)",
        order: 8,
        exercises: [
          { exercise_id: "cardio-walk", order: 1 },
          { exercise_id: "reverse-prayer", order: 2 },
          { exercise_id: "breathing-478", order: 3 }
        ]
      }
    ]
  },
  {
    id: "12-SET-DUAL-SKILL-1",
    name: "LUF A: Planche & Push Power",
    day_of_week: "TAG 1",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "1. Physio-GtG & Warm-up",
        order: 1,
        exercises: [
          { exercise_id: "foam-roll-ql", order: 1, duration: "2 min/Seite", note: "Mechanische Entkopplung der LWS-Bremse" },
          { exercise_id: "glute-bridge-iso", order: 2, duration: "20s", rest: 30, rpe: "5", note: "Reziproke Hemmung M. iliopsoas" },
          { exercise_id: "slow-dead-bug", order: 3, reps: "6/Seite", rest: 30, rpe: "5", note: "TVA-Bahnung ohne Psoas-Zug" },
          { exercise_id: "wrist-mobility-advanced", order: 4, reps: "15 Reps/Dir", rest: 30, rpe: "5", note: "Banded Distraction für Handgelenks-Entlastung" },
          { exercise_id: "planche-shrugs", order: 5, reps: "10", rest: 45, rpe: "6", note: "Serratus-Protraktions-Check" },
          { exercise_id: "straddle-compression-lifts", order: 6, reps: "5", rest: 45, rpe: "7", note: "Hip Flexor & Core PPT Lock" }
        ]
      },
      {
        name: "2. LUF Skill Unit (Heavy)",
        order: 2,
        exercises: [
          { exercise_id: "unassisted-planche-hold", order: 1, override_sets: 3, duration: "Max", rest: 180, rpe: "10", note: "Top Set: HS-Entry. RPE 10." },
          { exercise_id: "planche-band-negatives", order: 2, override_sets: 3, duration: "15s TUT", rest: 180, rpe: "10", note: "5/5/5 Negativ" }
        ]
      },
      {
        name: "3. Strength Foundation",
        order: 3,
        exercises: [
          { exercise_id: "weighted-dips", order: 1, override_sets: 3, reps: "5-8", rest: 180, rpe: "9", note: "Vert Push (+20kg)" },
          { exercise_id: "pseudo-planche-pushups", order: 2, override_sets: 3, reps: "Max", rest: 120, rpe: "10", note: "Horiz Push (+Partials)" }
        ]
      }
    ]
  },
  {
    id: "12-SET-DUAL-SKILL-2",
    name: "LUF B: Front Lever & Pull Power",
    day_of_week: "TAG 2",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "1. Physio-GtG & Warm-up",
        order: 1,
        exercises: [
          { exercise_id: "foam-roll-ql", order: 1, duration: "2 min/Seite", note: "LWS-Bremse lösen" },
          { exercise_id: "psoas-pendel", order: 2, duration: "1 min/Seite", note: "Hüftbeuger deaktivieren" },
          { exercise_id: "glute-bridge-iso", order: 3, duration: "20s", rest: 30, rpe: "5", note: "Reziproke Hemmung Psoas" },
          { exercise_id: "shoulder-circles", order: 4, reps: "15-20x", rest: 0, rpe: "6", note: "Schulter- und Handgelenkkreise zur Gelenkschmiere" },
          { exercise_id: "scapular-pullups", order: 5, reps: "8", rest: 45, rpe: "6", note: "Lat Scapular Depression" },
          { exercise_id: "straight-arm-pulldowns", order: 6, reps: "10", rest: 60, rpe: "7", note: "Lat activation carry-over" },
          { exercise_id: "hollow-leg-raise-tilt", order: 7, duration: "8s Hold", rest: 45, rpe: "7", note: "Core PPT long-lever control" }
        ]
      },
      {
        name: "2. LUF Skill Unit (Heavy)",
        order: 2,
        exercises: [
          { exercise_id: "unassisted-fl-hold", order: 1, override_sets: 3, duration: "Max", rest: 180, rpe: "10", note: "Top Set: Inverted-Entry." },
          { exercise_id: "fl-band-negatives", order: 2, override_sets: 3, duration: "15s TUT", rest: 180, rpe: "10", note: "5/5/5 Negativ" }
        ]
      },
      {
        name: "3. Strength Foundation",
        order: 3,
        exercises: [
          { exercise_id: "weighted-pullups", order: 1, override_sets: 3, reps: "5-8", rest: 180, rpe: "9", note: "Vert Pull (explosiv)" },
          { exercise_id: "tuck-fl-rows", order: 2, override_sets: 3, reps: "Max", rest: 120, rpe: "10", note: "Horiz Pull (+Partials)" }
        ]
      }
    ]
  },
  {
    id: "testing",
    name: "Status-Check / Evaluation",
    day_of_week: "Optional",
    type: "FLOW",
    gate_check_required: false,
    blocks: [
      {
        name: "Baseline Test",
        order: 1,
        exercises: []
      }
    ]
  },
  {
    id: "OLIVER-PLAN-A",
    name: "Oliver: Straddle Planche A (Drücken & Negativ)",
    day_of_week: "Tag 1 (Wechselnd)",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "🔵 AUFWÄRMEN: Handgelenke & Band-Fokus",
        order: 1,
        exercises: [
          { exercise_id: "wrist-mobility-banded", order: 1 },
          { exercise_id: "shoulder-circles", order: 2 },
          { exercise_id: "scapula-pushups", order: 3 },
          { exercise_id: "banded-straddle-priming", order: 4, note: "Viel Band zur Unterstützung (Priming)" }
        ]
      },
      {
        name: "🎯 HAUPT-ÜBUNG: Planche Halten (Statisch)",
        order: 2,
        exercises: [
          { exercise_id: "planche-test", order: 1, duration: "Max", rest: 180, note: "Top Set: So lange wie möglich halten" },
          { exercise_id: "planche-negative", order: 2, duration: "15s TUT", rest: 180, note: "Kontrolliertes Ablassen (5/5/5)" }
        ]
      },
      {
        name: "💪 KRAFT: Planche-Drücken (Dynamisch)",
        order: 3,
        exercises: [
          { exercise_id: "pseudo-planche-presses", order: 1, reps: "5-8", rest: 150, note: "Hüfte kontrolliert hochdrücken" }
        ]
      },
      {
        name: "↕️ BALANCE: Hoch-Drücken & Ziehen",
        order: 4,
        exercises: [
          { exercise_id: "weighted-pullups-oliver", order: 1, reps: "5-8", rest: 180, note: "Klimmzüge mit Gewicht" },
          { exercise_id: "weighted-dips-oliver", order: 2, reps: "5-8", rest: 180, note: "Dips mit Gewicht" }
        ]
      },
      {
        name: "↔️ AUSGLEICH: Rudern (Horizontal)",
        order: 5,
        exercises: [
          { exercise_id: "horizontal-rows", order: 1, reps: "8-12", rest: 120 }
        ]
      },
      {
        name: "🍗 HÜFT-ÖFFNER & CORE (Gym-Block)",
        order: 6,
        exercises: [
          { exercise_id: "hip-opening-activation", order: 1 },
          { exercise_id: "hip-opening-core-drill", order: 2, reps: "8-10" }
        ]
      },
      {
        name: "🟣 COOL-DOWN: Entspannung",
        order: 7,
        exercises: [
          { exercise_id: "childs-pose", order: 1 },
          { exercise_id: "breathing-478", order: 2 }
        ]
      }
    ]
  },
  {
    id: "OLIVER-PLAN-B",
    name: "Oliver: Straddle Planche B (Liegestütze mit Last)",
    day_of_week: "Tag 2 (Wechselnd)",
    type: "TRAINING",
    gate_check_required: true,
    blocks: [
      {
        name: "🔵 AUFWÄRMEN: Handgelenke & Band-Fokus",
        order: 1,
        exercises: [
          { exercise_id: "wrist-mobility-banded", order: 1 },
          { exercise_id: "shoulder-circles", order: 2 },
          { exercise_id: "scapula-pushups", order: 3 },
          { exercise_id: "banded-straddle-priming", order: 4, note: "Viel Band zur Unterstützung (Priming)" }
        ]
      },
      {
        name: "🎯 HAUPT-ÜBUNG: Planche Halten (Statisch)",
        order: 2,
        exercises: [
          { exercise_id: "planche-test", order: 1, duration: "Max", rest: 180, note: "Top Set: So lange wie möglich halten" },
          { exercise_id: "planche-negative", order: 2, duration: "15s TUT", rest: 180, note: "Kontrolliertes Ablassen (5/5/5)" }
        ]
      },
      {
        name: "💪 KRAFT: Planche-Liegestütze (Dynamisch)",
        order: 3,
        exercises: [
          { exercise_id: "rucked-planche-pushups", order: 1, reps: "5-8", rest: 150, note: "Rucksack fest schnallen!" }
        ]
      },
      {
        name: "↕️ BALANCE: Hoch-Drücken & Ziehen",
        order: 4,
        exercises: [
          { exercise_id: "weighted-pullups-oliver", order: 1, reps: "5-8", rest: 180 },
          { exercise_id: "weighted-dips-oliver", order: 2, reps: "5-8", rest: 180 }
        ]
      },
      {
        name: "↔️ AUSGLEICH: Rudern (Horizontal)",
        order: 5,
        exercises: [
          { exercise_id: "horizontal-rows", order: 1, reps: "8-12", rest: 120 }
        ]
      },
      {
        name: "🍗 HÜFT-ÖFFNER & CORE (Gym-Block)",
        order: 6,
        exercises: [
          { exercise_id: "hip-opening-activation", order: 1 },
          { exercise_id: "hip-opening-core-drill", order: 2, reps: "8-10" }
        ]
      },
      {
        name: "🟣 COOL-DOWN: Entspannung",
        order: 7,
        exercises: [
          { exercise_id: "childs-pose", order: 1 },
          { exercise_id: "breathing-478", order: 2 }
        ]
      }
    ]
  }
];

export const AVAILABLE_PLANS: TrainingPlan[] = [
  {
    id: "12-set-dual-skill-protocol",
    name: "12-Satz Kraft-Protokoll",
    description: "Maximale Muskel-Aktivierung und gezieltes Kraft-Training für schnelle Erfolge.",
    days: defaultTrainingDays.filter(d => d.id.startsWith("12-SET-DUAL-SKILL") || d.id === "testing")
  },
  {
    id: "atlas-straddle-protocol",
    name: "ATLAS Planche Training",
    description: "Dein Weg zur Grätsche-Planche. Wir trainieren jeden 2. Tag abwechselnd Kraft und Haltezeit. Fokus: Bewegliche Hüften und starke Schultern – ganz ohne Fachchinesisch.",
    days: defaultTrainingDays.filter(d => d.id.startsWith("OLIVER-PLAN") || d.id.startsWith("12-SET"))
  }
];

export const defaultProfile: AthleteProfile = {
  name: "Sascha",
  bodyweight_kg: 68,
  level: 1,
  xp: 0,
  title: "ATLAS ELITE Athlete",
  achievements: [],
  skill_status: [],
  weighted_status: [],
  health: {
    ql_pain: 2,
    psoas_status: 'OK',
    gate_check_active: true,
    current_phase: 'PLANCHE AUFBAU',
    injuries: []
  },
  periodization: {
    currentWeek: 2,
    currentPhase: 'ACCUMULATION',
    blockNumber: 1,
    targetRpeBase: 8,
    isDeload: false
  },
  skills: [
    { name: "Front Lever", percent: 45, detail: "Full: 2s | Half-Lay: 5s" },
    { name: "Planche", percent: 35, detail: "Straddle: 1s | Adv Tuck: 5s" },
    { name: "Handstand", percent: 50, detail: "Solid Hold" }
  ],
  experience: "Fortgeschritten",
  frequency: "Jeden 2. Tag",
  qlStatus: "2/10",
  psoasStatus: "Stabil",
  gateCheck: true,
  pullUp1rm: "+55kg (geschätzt)",
  pullUp1rmReduced: "+40kg (Arbeitsgewicht)",
  dip1rm: "+66kg (geschätzt)",
  dip1rmReduced: "+50kg (Arbeitsgewicht)",
  phase: "Aufbau",
  volume: "Hohes Volumen",
  deload: "In 2 Wochen",
  deepBioData: {
    recoveryRate: 8,
    injuryHistory: ["Psoas Overload"],
    preferredTrainingTime: "07:00",
    equipmentAccess: ["Rings", "Parallettes", "Bands", "Weights"],
    appleHealthSynced: true
  },
  selectedPlanId: "atlas-straddle-protocol",
};
