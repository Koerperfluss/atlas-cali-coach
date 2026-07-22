import type { SessionFeedback, ExerciseFeedback } from '../types/coach';

export type GornationBand = "Ultra Light" | "Light" | "Medium" | "Heavy" | "None";

/**
 * Gornation Resistance Band Logic
 * Berechnet die durchschnittliche Entlastung basierend auf den Herstellerangaben.
 * Bänder können kombiniert werden (z.B. Medium + Light).
 */
export function getBandAssist(bands: GornationBand[]): number {
  const bandValues: Record<GornationBand, number> = {
    "Ultra Light": 4.5, // Schnitt von 2-7kg (Warm-Up, Korrektur)
    "Light": 10,        // Schnitt von 5-15kg (Kleine Unterstützung, letzter Schritt Planche/FL)
    "Medium": 20,       // Schnitt von 10-30kg (Universell, Erlernen von Planche/FL)
    "Heavy": 30,        // Schnitt von 20-40kg (Kraftpaket, starker Widerstand)
    "None": 0
  };
  return bands.reduce((acc, band) => acc + bandValues[band], 0);
}

/**
 * J-Power Index (Joint Power Index / Gelenkbelastung)
 * Dynamisiert die Belastung für einen 92kg Athleten bei 185cm Hebelweg.
 * Berücksichtigt Bodyweight, Körpergröße (Hebel) und Band-Assistenz.
 */
export function calculateJPowerIndex(bodyweight: number = 92, heightCm: number = 185, bands: GornationBand[] = ["None"]): { effectiveLoad: number, jPower: number, riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL" } {
  const assist = getBandAssist(bands);
  const effectiveLoad = Math.max(0, bodyweight - assist);
  
  // Hebel-Faktor (normalisiert auf 175cm Standard-Athleten)
  const leverFactor = heightCm / 175; 
  
  // J-Power = Effektive Last * Hebelwirkung. Multiplikator 1.2 für statische Holds (Planche/FL)
  const jPower = parseFloat((effectiveLoad * leverFactor * 1.2).toFixed(2));
  
  let riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL" = "LOW";
  if (jPower > 110) riskLevel = "CRITICAL"; // Bei 92kg unassisted Planche -> 113.5 (Critical)
  else if (jPower > 90) riskLevel = "HIGH";
  else if (jPower > 70) riskLevel = "MODERATE";

  return { effectiveLoad, jPower, riskLevel };
}

/**
 * Simulation: 92kg vs 80kg Baseline
 * Verdeutlicht die massive Mehrbelastung des 92kg/185cm Athleten ggü. einem 80kg/175cm Athleten.
 */
export function simulateLoadDifference(bands: GornationBand[] = ["None"]): { bw92_JPower: number, bw80_JPower: number, penalty: string } {
  const j92 = calculateJPowerIndex(92, 185, bands).jPower;
  const j80 = calculateJPowerIndex(80, 175, bands).jPower;
  const diff = parseFloat(((j92 / j80 - 1) * 100).toFixed(1));
  return { bw92_JPower: j92, bw80_JPower: j80, penalty: `+${diff}% Gelenk-Mehrbelastung` };
}

export interface Adjustment {
  action: "maintain" | "increase" | "decrease" | "regress" | "reduce" | "deload" | "psoas_rest";
  holdTimeChange_pct?: number;
  setsChange?: number;
  reason: string;
}

/**
 * WINDSURF-INPUT: Hold Degradation Index.
 * Analyzes the drop in hold time across sets to detect acute fatigue.
 */
function checkHoldDegradation(exercise: ExerciseFeedback): boolean {
  if (!exercise.holdTimes || exercise.holdTimes.length < 2) return false;
  const first = exercise.holdTimes[0];
  const last = exercise.holdTimes[exercise.holdTimes.length - 1];
  // If hold time drops by more than 30%, trigger fatigue alert
  return (last / first) < 0.7;
}

/**
 * WINDSURF-INPUT: Psoas Stress Detection.
 * High soreness in hip flexors + failing form in posterior chain exercises.
 */
function detectPsoasOverload(feedback: SessionFeedback): boolean {
  // Check if soreness is localized in hip flexors (if metadata provided) or high overall
  const highSoreness = feedback.soreness >= 8;
  const flExercises = feedback.exercises.filter(e => e.name.toLowerCase().includes("front lever") || e.name.toLowerCase().includes("fl"));
  const formFailure = flExercises.some(e => e.formQuality === "breaking" || e.formQuality === "failed");
  
  return highSoreness && formFailure;
}

/**
 * WINDSURF-INPUT: Pain Kill-Switch.
 * Immediate stop if pain threshold is exceeded.
 */
export function checkPainKillSwitch(painLevel: number, location: string): { stop: boolean; message: string } {
  if (painLevel >= 4 && (location.toLowerCase().includes("psoas") || location.toLowerCase().includes("lws") || location.toLowerCase().includes("lower back"))) {
    return { 
      stop: true, 
      message: "SAFETY KILL-SWITCH: Schmerzlevel im kritischen Bereich (Psoas/LWS). Training sofort abbrechen oder auf Rezi-Modus wechseln." 
    };
  }
  return { stop: false, message: "" };
}

/**
 * WINDSURF-INPUT: Lever Modification Logic.
 * Suggests shortening the lever (bending knees) based on pain feedback.
 */
export function suggestLeverModification(painLevel: number, exerciseName: string): string | null {
  if (painLevel >= 3 && (exerciseName.toLowerCase().includes("front lever") || exerciseName.toLowerCase().includes("fl"))) {
    return "HEBEL-MODIFIKATOR: Knie 5cm beugen (Short Lever), um Psoas-Stress bei >185cm Hebel zu minimieren.";
  }
  return null;
}

/**
 * GtG Intensity Guard.
 * Ensures GtG sets stay in the neurological recruitment zone without fatigue.
 */
export function validateGtGIntensity(rpe: number): { ok: boolean; message: string } {
  if (rpe > 5) {
    return { ok: false, message: "GtG VETO: RPE zu hoch (Ziel 4-5). Intensität reduzieren, um ZNS-Fatigue zu vermeiden." };
  }
  return { ok: true, message: "GtG OK: Neuronale Bahnung im Zielbereich." };
}

/**
 * Autoregulation logic based on session feedback and historical data.
 * Includes RPE checks, recovery metrics, and Windsurf's fatigue insights.
 */
export function autoregulate(feedback: SessionFeedback, history: SessionFeedback[]): Adjustment {
  if (!feedback.exercises || feedback.exercises.length === 0) {
    return { action: "maintain", reason: "Keine Übungsdaten für Autoregulation verfügbar." };
  }

  const avgActualRPE = feedback.exercises.reduce((acc, e) => acc + (e.actualRPE || 0), 0) / feedback.exercises.length;
  const avgPlannedRPE = feedback.exercises.reduce((acc, e) => acc + (e.plannedRPE || 0), 0) / feedback.exercises.length;
  const avgDelta = avgActualRPE - avgPlannedRPE;
  const is555Session = feedback.exercises.some(e => e.is555);
  const all555clean = feedback.exercises.filter(e => e.is555).every(e => e.actualRPE <= 8 && e.formQuality === "clean");

  // 1. Recovery Deficit (High priority)
  if (feedback.sleepQuality <= 4 || feedback.soreness >= 9) {
    return { action: "reduce", setsChange: -1, reason: "ZNS SAFETY LOCK: Ungenügende Erholung (Schlaf/Soreness). Volumen reduziert." };
  }

  // 1.5 555-System Progression (High priority for strength)
  if (is555Session && all555clean) {
    return { action: "increase", reason: "555-READY: Bedingung erfüllt (5x5 clean @ RPE <= 8). Steigerung um +5 Einheiten (kg/Band)." };
  }

  // 2. Psoas Protection (High priority for Sascha)
  if (detectPsoasOverload(feedback)) {
    return { action: "psoas_rest", holdTimeChange_pct: -30, reason: "PSOAS VETO: Hoher Stress erkannt. Reduktion zwingend (Athlete Safe Mode)." };
  }

  // 3. Form Failure
  if (feedback.exercises.some(e => e.formQuality === "failed")) {
    return { action: "regress", holdTimeChange_pct: -20, reason: "FORM BREAK: Versagen in der Session. Regression empfohlen." };
  }

  // 3. WINDSURF-INPUT: Accumulated Fatigue (Check last 3 sessions)
  const last3 = [feedback, ...history].slice(0, 3);
  const consecutiveHard = last3.every(s => s.exercises.some(e => e.actualRPE >= 9.5));
  if (consecutiveHard && last3.length >= 3) {
    return { action: "deload", reason: "Systemische Erschöpfung erkannt (3+ harte Sessions). Planmäßiger Deload empfohlen." };
  }

  // 4. WINDSURF-INPUT: Hold Degradation
  if (feedback.exercises.some(e => checkHoldDegradation(e))) {
    return { action: "decrease", setsChange: -1, reason: "Starker Abfall der Haltezeit (Degradation Index). Volumen-Cut nötig." };
  }

  // 5. Standard RPE Adjustments
  if (avgDelta >= 1.5) {
    return { action: "decrease", holdTimeChange_pct: -15, setsChange: -1, reason: "RPE deutlich über Plan." };
  }

  if (avgDelta <= -1.5) {
    return { action: "increase", holdTimeChange_pct: 10, reason: "RPE deutlich unter Plan. Intensität erhöht." };
  }

  return { action: "maintain", reason: "Session-Parameter stabil." };
}
