import type { BlockType } from '../types/coach';

/**
 * Determines the split type based on training frequency.
 */
export function determineSplit(frequency: number) {
  if (frequency <= 2) return "pushPull";
  if (frequency === 3) return "fullBody";
  return "skillSplit";
}

/**
 * Generates a weekly RPE target based on the block and week number.
 */
export function getRpeTarget(block: BlockType, weekNumber: number): number {
  if (block === "accumulation") return 7 + (weekNumber - 1) * 0.5;
  if (block === "intensification") return 8 + (weekNumber - 1) * 0.5;
  if (block === "realization") return weekNumber === 1 ? 9.5 : 10;
  if (block === "deload") return 6;
  return 7;
}

/**
 * WINDSURF-INPUT: Priority Waves logic for 2x/week athletes.
 * Rotates focus between Front Lever and Planche to ensure stimulus density.
 */
export function getWeeklyFocus(weekNumber: number, goals: string[]): string {
  if (goals.length < 2) return goals[0] || "General Strength";
  // Alternate focus every week
  const focusIndex = (weekNumber - 1) % goals.length;
  return `${goals[focusIndex]} Focus`;
}

/**
 * Built-in mobility blocks based on ATLAS evidence (Psoas/QL focus).
 */
export const ATLAS_MOBILITY_BLOCKS = {
  psoas_release: ["90/90 Hip Switch", "Psoas-Release with Ball", "Dead Hang 30s"],
  ql_stretch: ["Lateral Side Bend", "QL-Stretch (Floor)", "Child's Pose Side Reach"],
  wrist_prep: ["Wrist Circles", "First Knuckle Raises", "Palm Pulses"]
};

// Template for a standard 8-week mesocycle
export const ATLAS_MESOCYCLE_CONFIG = [
  { block: "accumulation", duration: 3 },
  { block: "intensification", duration: 3 },
  { block: "realization", duration: 1 },
  { block: "deload", duration: 1 }
] as const;
