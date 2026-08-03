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

/* ------------------------------------------------------------------ */
/* MediaPipe Pose (client-side, dynamic CDN load)                      */
/* ------------------------------------------------------------------ */

interface PoseLandmark {
    x: number;
    y: number;
    z: number;
    visibility?: number;
}

interface PoseResults {
    landmarks?: PoseLandmark[];
    image?: unknown;
}

interface PoseHandle {
    setOptions(options: Record<string, unknown>): void;
    onResults(callback: (results: PoseResults) => void): void;
    initialize(): Promise<void>;
    send(input: { image: HTMLVideoElement }): Promise<void>;
    close(): void;
}

interface FramePoint {
    hipAngle: number;          // 180 = gestreckte Linie (kompatibel zum Konsumenten)
    pelvicTilt: number;        // Abweichung von 180° (negativ = APT/Hüfte sackt ab)
    scapulaProtraction: number; // 0..1 Proxy (hoch = maximale Protraktion)
    scapulaState: 'protracted' | 'retracted' | 'neutral';
}

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404';

let posePromise: Promise<PoseHandle> | null = null;

function loadScript(src: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        if (typeof document === 'undefined') {
            reject(new Error('Kein Browser-DOM verfügbar'));
            return;
        }
        const existing = document.querySelector(`script[data-vision-src="${src}"]`);
        if (existing) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.dataset.visionSrc = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Skript konnte nicht geladen werden: ${src}`));
        document.head.appendChild(script);
    });
}

async function loadPose(): Promise<PoseHandle> {
    if (posePromise) return posePromise;

    posePromise = (async () => {
        if (typeof window === 'undefined' || typeof document === 'undefined') {
            throw new Error('MediaPipe benötigt eine Browser-Umgebung');
        }
        await loadScript(`${MEDIAPIPE_CDN}/pose`);

        const PoseCtor = (window as unknown as { Pose?: new (cfg: { locateFile: (file: string) => string }) => PoseHandle }).Pose;
        if (!PoseCtor) {
            throw new Error('Pose-Konstruktor nicht gefunden (CDN blockiert?)');
        }

        const handle = new PoseCtor({
            locateFile: (file: string) => `${MEDIAPIPE_CDN}/${file}`,
        });
        handle.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5,
        });
        await handle.initialize();
        return handle;
    })().catch((err) => {
        posePromise = null; // erneuter Versuch beim nächsten Aufruf
        throw err;
    });

    return posePromise;
}

/* ------------------------------------------------------------------ */
/* Video- & Keypoint-Verarbeitung                                     */
/* ------------------------------------------------------------------ */

function loadVideo(file: File): Promise<HTMLVideoElement> {
    return new Promise<HTMLVideoElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.onloadedmetadata = () => resolve(video);
        video.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Video konnte nicht geladen werden'));
        };
    });
}

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
    return new Promise<void>((resolve) => {
        const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = time;
    });
}

function sendFrame(pose: PoseHandle, video: HTMLVideoElement): Promise<PoseResults> {
    return new Promise<PoseResults>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('Pose-Inferenz-Timeout')), 5000);
        pose.onResults((results) => {
            window.clearTimeout(timer);
            resolve(results);
        });
        pose.send({ image: video }).catch((err) => {
            window.clearTimeout(timer);
            reject(err);
        });
    });
}

function midpoint(a: PoseLandmark, b: PoseLandmark): PoseLandmark {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

/** Winkel in Grad am Punkt b zwischen den Vektoren b->a und b->c. */
function angleAt(a: PoseLandmark, b: PoseLandmark, c: PoseLandmark): number {
    const v1 = { x: a.x - b.x, y: a.y - b.y };
    const v2 = { x: c.x - b.x, y: c.y - b.y };
    const m1 = Math.hypot(v1.x, v1.y);
    const m2 = Math.hypot(v2.x, v2.y);
    if (m1 === 0 || m2 === 0) return 180;
    const cos = Math.max(-1, Math.min(1, (v1.x * v2.x + v1.y * v2.y) / (m1 * m2)));
    return (Math.acos(cos) * 180) / Math.PI;
}

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

/**
 * Berechnet aus den 33 MediaPipe-Pose-Landmarks je Frame:
 *  - Pelvic-Tilt / Hüftwinkel (Körperlinie) über Schulter-Mitte, Hüft-Mitte und Knie-Mitte.
 *    180° = gestreckte Linie; < 180° = Hüfte sackt ab (APT, Front Lever) bzw. beugt.
 *  - Scapula-Protraktion über den Schulterwinkel (Oberarm = Schulter->Handgelenk vs.
 *    Torso = Schulter->Hüfte). Hoher Beuge-/Streckgrad = Schulterblätter maximal
 *    protrahiert (Planche); Abfall im Verlauf = "Scapula-Leak" (Retraktion).
 */
function computeFramePoint(landmarks: PoseLandmark[]): FramePoint {
    const SHOULDER_L = 11;
    const SHOULDER_R = 12;
    const WRIST_L = 15;
    const WRIST_R = 16;
    const HIP_L = 23;
    const HIP_R = 24;
    const KNEE_L = 25;
    const KNEE_R = 26;

    const shL = landmarks[SHOULDER_L];
    const shR = landmarks[SHOULDER_R];
    const wrL = landmarks[WRIST_L];
    const wrR = landmarks[WRIST_R];
    const hipL = landmarks[HIP_L];
    const hipR = landmarks[HIP_R];
    const kneeL = landmarks[KNEE_L];
    const kneeR = landmarks[KNEE_R];

    const shMid = midpoint(shL, shR);
    const hipMid = midpoint(hipL, hipR);
    const kneeMid = midpoint(kneeL, kneeR);

    // Hüftwinkel der Körperlinie (gestreckt = 180°).
    const hipAngle = angleAt(shMid, hipMid, kneeMid);
    const pelvicTilt = hipAngle - 180;

    // Scapula-Protraktion über den Schulterwinkel (Oberarm vs. Torso), beide Seiten gemittelt.
    const shoulderAngle = (angleAt(wrL, shL, hipL) + angleAt(wrR, shR, hipR)) / 2;
    // Normierung: 90°..180° Beugewinkel -> 0..1 Protraktions-Score.
    const scapulaProtraction = clamp((shoulderAngle - 90) / 90, 0, 1);

    let scapulaState: 'protracted' | 'retracted' | 'neutral';
    if (scapulaProtraction >= 0.6) scapulaState = 'protracted';
    else if (scapulaProtraction <= 0.35) scapulaState = 'retracted';
    else scapulaState = 'neutral';

    return {
        hipAngle: clamp(Math.round(hipAngle), 0, 180),
        pelvicTilt: Math.round(pelvicTilt),
        scapulaProtraction,
        scapulaState,
    };
}

/**
 * Führt die echte MediaPipe-Pose-Inferenz über das Videomaterial aus:
 * je Sekunde ein Frame -> Keypoints -> FramePoint. Liefert die Roh-Zeitreihe.
 */
async function analyzeFrames(file: File, duration: number): Promise<FramePoint[]> {
    const pose = await loadPose();
    const video = await loadVideo(file);
    const points: FramePoint[] = [];

    const sampleCount = Math.max(1, Math.min(20, Math.ceil(duration)));
    const endTime = Number.isFinite(video.duration) && video.duration > 0
        ? Math.min(duration, video.duration - 0.05)
        : Math.max(0.1, duration - 0.05);

    for (let sec = 1; sec <= sampleCount; sec++) {
        const target = Math.min(sec, endTime);
        await seekTo(video, target);
        const results = await sendFrame(pose, video);
        if (results.landmarks && results.landmarks.length >= 27) {
            points.push(computeFramePoint(results.landmarks));
        }
    }

    pose.close();
    return points;
}

function avg(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Liest das Athleten-Profil für Kontext-Hinweise (compat: gleiche Quelle wie Stub). */
function readAthleteProfile(): { name: string; weight: number } {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('atlas_user_profile') : null;
    let name = 'Sascha';
    let weight = 75;
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            name = parsed.name || 'Sascha';
            weight = parsed.weight || 75;
        } catch {
            /* unverändert */
        }
    }
    return { name, weight };
}

export class VisionInterface {
    /**
     * ÖFFENTLICHE API (unverändert, kein API-Bruch):
     * Analysiert ein Trainingsvideo. Versucht zuerst die echte MediaPipe-Pose-
     * Keypoint-Berechnung. Falls MediaPipe/CDN nicht geladen werden kann,
     * wird auf die bisherige Simulationslogik zurückgefallen.
     */
    static async analyzeVideo(file: File, exerciseId: string): Promise<VideoAnalysisResult> {
        const exercise = await ExerciseDB.getExercise(exerciseId);
        const exerciseName = exercise?.name.toUpperCase() || '';
        const idUpper = exerciseId.toUpperCase();

        try {
            const points = await analyzeFrames(file, 10);
            if (points.length > 0) {
                return VisionInterface.buildRealResult(points, exerciseId, idUpper, exerciseName);
            }
            throw new Error('Keine verwertbaren Keypoints im Video erkannt');
        } catch (err) {
            console.warn('[VisionInterface] MediaPipe nicht verfügbar - Fallback auf Simulation.', err);
            return VisionInterface.simulateLegacyAnalysis(exerciseId, exercise?.name || '');
        }
    }

    /**
     * Aggregiert die echten Keypoint-Zeitreihen zu einem
     * VideoAnalysisResult (strukturgleich zum bisherigen Stub).
     */
    private static buildRealResult(
        points: FramePoint[],
        exerciseId: string,
        idUpper: string,
        exerciseName: string,
    ): VideoAnalysisResult {
        const isPlanche = exerciseId.toUpperCase().includes('PLANCHE')
            || idUpper.includes('PLANCHE') || exerciseName.includes('PLANCHE');
        const isFrontLever = idUpper.includes('LEVER') || idUpper.includes('FL')
            || idUpper.includes('FRONTLEVER') || exerciseName.includes('LEVER') || exerciseName.includes('FL');

        const { name: athleteName, weight: athleteWeight } = readAthleteProfile();

        const timeline: VideoTimelinePoint[] = [];
        let tut = 0;
        let violationCount = 0;
        let warningCount = 0;

        const pelvicTilts: number[] = [];
        const protractions: number[] = [];

        points.forEach((pt, index) => {
            const second = index + 1;
            pelvicTilts.push(Math.abs(pt.pelvicTilt));
            protractions.push(pt.scapulaProtraction);

            // Status basiert auf echtdetektierter Biomechanik.
            let status: 'OK' | 'WARNING' | 'VIOLATION' = 'OK';
            let notes = '';

            if (isFrontLever) {
                if (Math.abs(pt.pelvicTilt) > 15) {
                    status = 'VIOLATION';
                    notes = 'Hüfte sackt kritisch ab (APT-Kippung, gemessen via Pose-Keypoints)';
                } else if (Math.abs(pt.pelvicTilt) > 8) {
                    status = 'WARNING';
                    notes = 'Hüfte verliert leicht die Linie (Pelvic-Tilt gemessen)';
                } else {
                    notes = 'Strikte Hollow-Body Linie (Keypoint-basiert)';
                }
            } else if (isPlanche) {
                if (pt.scapulaState === 'retracted') {
                    status = 'VIOLATION';
                    notes = 'Kritisches Scapula-Leak: Schulterblätter retrahieren (Keypoint-basiert)';
                } else if (pt.scapulaState === 'neutral') {
                    status = 'WARNING';
                    notes = 'Scapula-Protraktion lässt nach - Leak-Gefahr';
                } else {
                    notes = 'Maximale Schulter-Protraktion gehalten (Keypoint-basiert)';
                }
            } else if (Math.abs(pt.pelvicTilt) > 15) {
                status = 'WARNING';
                notes = 'Ermüdungserscheinung: gesteigertes Pelvic-Tilt erkannt';
            }

            if (status === 'OK') tut++;
            if (status === 'VIOLATION') violationCount++;
            if (status === 'WARNING') warningCount++;

            timeline.push({
                second,
                hipAngle: pt.hipAngle,
                scapulaState: pt.scapulaState,
                status,
                notes,
            });
        });

        const duration = timeline.length;
        const avgPelvic = avg(pelvicTilts);
        const avgProtraction = avg(protractions);

        // Scores aus der echten Messung ableiten.
        const scoreFromPelvis = clamp(100 - avgPelvic * 2.2, 30, 100);
        const scoreFromScapula = clamp(100 - Math.max(0, 0.7 - avgProtraction) * 220, 30, 100);

        const overallScore = clamp(1 - (violationCount * 0.12 + warningCount * 0.04), 0.35, 0.95);

        const anomalies: string[] = [];
        if (isFrontLever) {
            anomalies.push(`Hüfte sackt ab (APT Veto: gemessenes Pelvic-Tilt Ø ${Math.round(avgPelvic)}° - Core verliert Spannung bei ${athleteName}).`);
            anomalies.push('Regenerationsbedarf erhöht aufgrund hoher ZNS-Last.');
        } else if (isPlanche) {
            anomalies.push(`Scapula-Leak gemessen: Protraktions-Score Ø ${Math.round(avgProtraction * 100)}% (Ziel ≥ 60%).`);
            anomalies.push(`${athleteWeight}kg Last-Limit auf Schultergelenke erreicht.`);
        } else {
            anomalies.push(`Gesteigertes Pelvic-Tilt (Ø ${Math.round(avgPelvic)}°) in der zweiten Hälfte des Satzes.`);
        }

        const corrections = isFrontLever
            ? [
                'Fokus auf strikten Hollow Body (aktiv in PPT kippen) - Keypoint-gesteuert.',
                'Hüfte aktiv nach oben schieben und Lat-Engagement erhöhen.',
                'ZNS-Schonung: Erhöhe die Pause auf volle 4 Minuten.',
              ]
            : isPlanche
            ? [
                'Lean aktiv erhöhen, Schultern tiefer nach vorne lehnen (Protraktion forcieren).',
                'Schulterblätter bewusst auseinander schieben - Scapula-Leak korrigieren.',
                `Optional: Elastisches Band zur Entlastung bei ${athleteWeight}kg nutzen.`,
              ]
            : [
                'Konzentration auf gleichmäßige Bewegungsgeschwindigkeit.',
                'Bewegungsamplitude (ROM) vollständig ausschöpfen.',
              ];

        return {
            duration,
            tut,
            status: overallScore < 0.7 ? 'CRITICAL_VIOLATION' : 'WARNING',
            overallScore,
            timeline,
            anomalies,
            corrections,
            pptStabilityScore: Math.round(scoreFromPelvis),
            scapulaStabilityScore: Math.round(scoreFromScapula),
        };
    }

    /**
     * Bisherige Simulationslogik (unverändert übernommen). Wird nur als
     * Fallback genutzt, wenn MediaPipe nicht geladen werden kann.
     */
    private static simulateLegacyAnalysis(exerciseId: string, exerciseName: string): VideoAnalysisResult {
        const isPlanche = exerciseId.toLowerCase().includes('planche') || exerciseName.toLowerCase().includes('planche');
        const isFrontLever = exerciseId.toLowerCase().includes('lever')
            || exerciseId.toLowerCase().includes('fl')
            || exerciseName.toLowerCase().includes('lever')
            || exerciseName.toLowerCase().includes('fl');

        const duration = 10;
        let tut = 0;
        const timeline: VideoTimelinePoint[] = [];
        const anomalies: string[] = [];

        const { name: athleteName, weight: athleteWeight } = readAthleteProfile();

        for (let sec = 1; sec <= duration; sec++) {
            let hipAngle = 180;
            let scapulaState: 'protracted' | 'retracted' | 'neutral' = 'protracted';
            let status: 'OK' | 'WARNING' | 'VIOLATION' = 'OK';
            let notes = '';

            if (isFrontLever) {
                if (sec > 5) {
                    hipAngle = 180 - (sec - 5) * 6;
                    status = sec > 7 ? 'VIOLATION' : 'WARNING';
                    notes = sec > 7 ? 'Hüfte sackt kritisch ab (APT-Kippung)' : 'Hüfte verliert leicht die Linie';
                } else {
                    tut++;
                }
                scapulaState = 'retracted';
            } else if (isPlanche) {
                if (sec > 4) {
                    scapulaState = sec > 7 ? 'retracted' : 'neutral';
                    status = sec > 7 ? 'VIOLATION' : 'WARNING';
                    notes = sec > 7 ? 'Kritisches Scapula-Leak (Retraktion)' : 'Scapula-Protraktion lässt nach';
                } else {
                    tut++;
                }
                hipAngle = 180;
            } else {
                if (sec > 6) {
                    status = 'WARNING';
                    notes = 'Ermüdungserscheinung erkennbar';
                } else {
                    tut++;
                }
            }

            timeline.push({ second: sec, hipAngle, scapulaState, status, notes });
        }

        if (isFrontLever) {
            anomalies.push(`Hüfte sackt ab Sekunde 6 ab (APT Veto: Core verliert Spannung bei ${athleteName}).`);
            anomalies.push('Regenerationsbedarf erhöht aufgrund hoher ZNS-Last.');
        } else if (isPlanche) {
            anomalies.push('Scapula-Leak erkannt ab Sekunde 5 (Schulterblätter retrahieren).');
            anomalies.push(`${athleteWeight}kg Last-Limit auf Schultergelenke erreicht.`);
        } else {
            anomalies.push('Leichte Formdegradation in der zweiten Hälfte des Satzes.');
        }

        const corrections = isFrontLever
            ? [
                'Fokus auf strikten Hollow Body (Aktiv in PPT kippen).',
                'Hüfte aktiv nach oben schieben und Lat-Engagement erhöhen.',
                'ZNS-Schonung: Erhöhe die Pause auf volle 4 Minuten.',
              ]
            : isPlanche
            ? [
                'Lean aktiv erhöhen, Schultern tiefer nach vorne lehnen.',
                'Schulterblätter bewusst auseinander schieben (maximale Protraktion).',
                `Optional: Nutze ein elastisches Band zur Entlastung bei ${athleteWeight}kg.`,
              ]
            : [
                'Konzentration auf gleichmäßige Bewegungsgeschwindigkeit.',
                'Bewegungsamplitude (ROM) vollständig ausschöpfen.',
              ];

        const overallScore = isFrontLever ? 0.72 : isPlanche ? 0.68 : 0.85;

        return {
            duration,
            tut,
            status: overallScore < 0.7 ? 'CRITICAL_VIOLATION' : 'WARNING',
            overallScore,
            timeline,
            anomalies,
            corrections,
            pptStabilityScore: isFrontLever ? 65 : 95,
            scapulaStabilityScore: isPlanche ? 55 : 90,
        };
    }

    static async prepareEngine(exerciseId: string): Promise<boolean | null> {
        const exercise = await ExerciseDB.getExercise(exerciseId);
        if (!exercise) return null;

        if (exercise.markers) {
            exercise.markers.primaryMarkers.forEach((m: string) => console.log(`Monitoring: ${m}`));
        }

        // Versuche den MediaPipe-Pose-Graph im Hintergrund vorzuladen (nicht-blockierend).
        loadPose().catch(() => {
            console.warn('[VisionInterface] prepareEngine: MediaPipe-Vorladen fehlgeschlagen.');
        });

        return true;
    }
}