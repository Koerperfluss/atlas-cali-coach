import { ExerciseDB } from './ExerciseDB';

export interface VideoTimelinePoint {
    second: number;
    hipAngle: number;
    scapulaState: 'protracted' | 'retracted' | 'neutral';
    status: 'OK' | 'WARNING' | 'VIOLATION';
    notes?: string;
}

export interface VideoAnalysisResult {
    duration: number;
    tut: number; // Time Under Tension
    status: 'OK' | 'WARNING' | 'CRITICAL_VIOLATION';
    overallScore: number;
    timeline: VideoTimelinePoint[];
    anomalies: string[];
    corrections: string[];
    pptStabilityScore: number;
    scapulaStabilityScore: number;
}

export class VisionInterface {
    static async analyzeVideo(_file: File, exerciseId: string): Promise<VideoAnalysisResult> {
        const exercise = await ExerciseDB.getExercise(exerciseId);
        const exerciseName = exercise?.name.toLowerCase() || '';
        
        // Simulation of a video processing delay
        await new Promise((resolve) => setTimeout(resolve, 3000));
        
        const isPlanche = exerciseId.toLowerCase().includes('planche') || exerciseName.includes('planche');
        const isFrontLever = exerciseId.toLowerCase().includes('lever') || exerciseId.toLowerCase().includes('fl') || exerciseName.includes('lever') || exerciseName.includes('fl');
        
        // We simulate a 10-second video analysis
        const duration = 10;
        let tut = 0;
        const timeline: VideoTimelinePoint[] = [];
        const anomalies: string[] = [];
        
        const rawProfile = localStorage.getItem('atlas_user_profile');
        let athleteName = 'Sascha';
        let athleteWeight = 75;
        if (rawProfile) {
            try {
                const parsed = JSON.parse(rawProfile);
                athleteName = parsed.name || 'Sascha';
                athleteWeight = parsed.weight || 75;
            } catch (e) {}
        }

        // Specific biomechanical analysis for dynamic bodyweight challenges
        for (let sec = 1; sec <= duration; sec++) {
            let hipAngle = 180; // Perfect straight line
            let scapulaState: 'protracted' | 'retracted' | 'neutral' = 'protracted';
            let status: 'OK' | 'WARNING' | 'VIOLATION' = 'OK';
            let notes = '';
            
            if (isFrontLever) {
                // Front Lever analysis: typical failure is pelvic tilt (APT / hip sagging) as fatigue kicks in
                if (sec > 5) {
                    hipAngle = 180 - (sec - 5) * 6; // Hip sags by 6 degrees per second after 5s
                    status = sec > 7 ? 'VIOLATION' : 'WARNING';
                    notes = sec > 7 ? 'Hüfte sackt kritisch ab (APT-Kippung)' : 'Hüfte verliert leicht die Linie';
                } else {
                    tut++; // Valid holds count towards TUT
                }
                scapulaState = 'retracted'; // Front Lever requires scapular retraction/neutral
            } else if (isPlanche) {
                // Planche analysis: typical failure is the "Scapula-Leak" where shoulder retraction happens
                if (sec > 4) {
                    scapulaState = sec > 7 ? 'retracted' : 'neutral';
                    status = sec > 7 ? 'VIOLATION' : 'WARNING';
                    notes = sec > 7 ? 'Kritisches Scapula-Leak (Retraktion)' : 'Scapula-Protraktion lässt nach';
                } else {
                    tut++;
                }
                hipAngle = 180; // Keep hips straight in mock
            } else {
                // Default exercise simulation
                if (sec > 6) {
                    status = 'WARNING';
                    notes = 'Ermüdungserscheinung erkennbar';
                } else {
                    tut++;
                }
            }
            
            timeline.push({
                second: sec,
                hipAngle,
                scapulaState,
                status,
                notes
            });
        }
        
        // Deduplicate and aggregate anomalies
        if (isFrontLever) {
            anomalies.push(`Hüfte sackt ab Sekunde 6 ab (APT Veto: Core verliert Spannung bei ${athleteName}).`);
            anomalies.push("Regenerationsbedarf erhöht aufgrund hoher ZNS-Last.");
        } else if (isPlanche) {
            anomalies.push("Scapula-Leak erkannt ab Sekunde 5 (Schulterblätter retrahieren).");
            anomalies.push(`${athleteWeight}kg Last-Limit auf Schultergelenke erreicht.`);
        } else {
            anomalies.push("Leichte Formdegradation in der zweiten Hälfte des Satzes.");
        }
        
        const corrections = isFrontLever 
            ? [
                "Fokus auf strikten Hollow Body (Aktiv in PPT kippen).",
                "Hüfte aktiv nach oben schieben und Lat-Engagement erhöhen.",
                "ZNS-Schonung: Erhöhe die Pause auf volle 4 Minuten."
              ]
            : isPlanche 
            ? [
                "Lean aktiv erhöhen, Schultern tiefer nach vorne lehnen.",
                "Schulterblätter bewusst auseinander schieben (maximale Protraktion).",
                `Optional: Nutze ein elastisches Band zur Entlastung bei ${athleteWeight}kg.`
              ]
            : [
                "Konzentration auf gleichmäßige Bewegungsgeschwindigkeit.",
                "Bewegungsamplitude (ROM) vollständig ausschöpfen."
              ];
              
        const overallScore = isFrontLever ? 0.72 : isPlanche ? 0.68 : 0.85;
        const status: 'OK' | 'WARNING' | 'CRITICAL_VIOLATION' = overallScore < 0.7 ? 'CRITICAL_VIOLATION' : 'WARNING';
        
        return {
            duration,
            tut,
            status,
            overallScore,
            timeline,
            anomalies,
            corrections,
            pptStabilityScore: isFrontLever ? 65 : 95,
            scapulaStabilityScore: isPlanche ? 55 : 90
        };
    }

    static async prepareEngine(exerciseId: string) {
        const exercise = await ExerciseDB.getExercise(exerciseId);
        if (!exercise) return null;

        if (exercise.markers) {
            exercise.markers.primaryMarkers.forEach((m: string) => console.log(`Monitoring: ${m}`));
        }
        return true;
    }
}

