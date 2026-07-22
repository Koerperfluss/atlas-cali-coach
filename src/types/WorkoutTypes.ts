// src/types/WorkoutTypes.ts

/** 
 * Definiert ein Workout-Element (z.B. Squat, Bench Press). 
 * Diese Struktur wird von der Datenquelle (externe API oder manuelle Eingabe) verwendet.
 */
export interface WorkoutExercise {
  id: string; // Eindeutiger ID für das Element
  name: string; // Anzeigename des Elements (z.B. "Kniebeugen")
  muscleGroup: 'LowerBody' | 'UpperBody' | 'Core'; // Welche Muskulatur primär beansprucht wird
  description: string; // Kurze Beschreibung der Ausführung
  defaultInputProps: Record<string, any>; // Standardwerte für die Eingabe (z.B. { weight: 0, reps: 1 })
}

/**
 * Definiert die möglichen Inputs, die vom Benutzer bei einem Satz erfasst werden können.
 * Diese Struktur sollte flexibel bleiben, um später neue Metriken zu integrieren (ZNS, TUT etc.).
 */
export interface ExerciseInputProps {
  weight: number; // Gewicht in Kilo oder Lbs
  reps: number;   // Wiederholungszahl
  sets: number;    // Sätze (optional)
  tutQuality: 'Low' | 'Medium' | 'High'; // Training Quality Assessment (subjektiv, z.B. durch User/AI)
}

/** 
 * Definiert das Format für ein einzelnes Logbuch-Eintrag.
 */
export interface WorkoutLogEntry {
    exerciseName: string;
    inputs: Record<string, any>; // Speichert die Rohdaten des Sets
    timestamp: Date;
    znsScore?: number;           // Optionaler berechneter ZNS/Anstrengungs-Score
}