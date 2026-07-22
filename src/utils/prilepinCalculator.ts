import type { PrilepinResult, BlockType } from '../types/coach';

interface PrilepinInput {
  maxHold_seconds: number;
  goal: "strength" | "hypertrophy";
  phase: BlockType;
  withBand?: boolean;
}

/**
 * Calculates isometric training parameters based on Steven Low's Prilepin tables.
 * Includes Windsurf's proposed Coefficient Formula for band assistance.
 */
export function calculatePrilepin(input: PrilepinInput): PrilepinResult {
  let effectiveMax = input.maxHold_seconds;

  // WINDSURF-INPUT: Coefficient Formula for band assistance
  if (input.withBand) {
    effectiveMax = Math.round(input.maxHold_seconds * 0.5);
  }

  // HARD RULE: < 5s -> Regression
  if (effectiveMax < 5) {
    return {
      holdTime_seconds: 0,
      sets: 0,
      totalTUT_seconds: 0,
      restBetweenSets_seconds: 0,
      rpe_target: 0,
      needsRegression: true,
      regressionNote: `Effektiver Max-Hold ${effectiveMax}s unter Minimum (5s). Bitte eine Progressionsstufe zurückgehen.`
    };
  }

  const phaseConfig = {
    accumulation:    { pct: 0.60, setsRange: [4, 6], rpe: 7,   rest: 120 },
    intensification: { pct: 0.70, setsRange: [4, 5], rpe: 8.5, rest: 180 },
    realization:     { pct: 0.75, setsRange: [3, 4], rpe: 9,   rest: 240 },
    deload:          { pct: 0.50, setsRange: [2, 3], rpe: 6,   rest: 120 }
  };

  const cfg = phaseConfig[input.phase] || phaseConfig.accumulation;
  const holdTime = Math.max(3, Math.round(effectiveMax * cfg.pct));
  
  // Volume target (Rep-equivalents converted to seconds)
  const volumeTarget = input.goal === "strength" ? 75 : 115;
  let sets = Math.round(volumeTarget / holdTime);
  sets = Math.max(cfg.setsRange[0], Math.min(cfg.setsRange[1], sets));

  return {
    holdTime_seconds: holdTime,
    sets,
    totalTUT_seconds: sets * holdTime,
    restBetweenSets_seconds: cfg.rest,
    rpe_target: cfg.rpe,
    needsRegression: false,
    degradationThreshold: Math.floor(holdTime * 0.7) // Threshold for "Hold Degradation Index"
  };
}

/**
 * Calculates eccentric (negative) training parameters.
 */
export function calculateEccentricProgram(maxEccentric_seconds: number) {
  if (maxEccentric_seconds < 5) {
    return { holdTime: 3, clusterReps: 2, sets: 2, level: "start", readyForConcentric: false };
  }
  const holdTime = Math.round(maxEccentric_seconds * 0.65);
  const level = holdTime >= 7 ? "advanced" : "progress";
  
  return {
    holdTime,
    clusterReps: level === "advanced" ? 3 : 2,
    sets: level === "advanced" ? 3 : 2,
    level,
    readyForConcentric: level === "advanced" && holdTime >= 10
  };
}
