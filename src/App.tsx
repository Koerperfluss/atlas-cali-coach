import * as React from 'react';
import { 
  Bot, 
  BookOpen, 
  TrendingUp, 
  Dumbbell, 
  Sparkles, 
  Key, 
  Send, 
  Upload, 
  Lock, 
  UserCheck, 
  Wind,
  Info,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { Onboarding } from './ui/onboarding/Onboarding';
import type { UserProfile } from './services/ProfileManager';
import exercisesData from './data/exercises.json';
import { SessionManager, type ExerciseSet } from './core/SessionManager';
import { ZNSManager } from './core/ZNSManager';
import { LogbookService } from './services/LogbookService';

// --- Test-/Bypass-Modus (für freies Navigieren & Testen) ---
// Aktiv per URL-Parameter ?test=1 / ?dev=1 / ?skip=1 oder über den
// "Testmodus"-Button im Onboarding. Umgeht das Anamnesen-Formular,
// damit du alle Ansichten frei durchklicken testen kannst.
const isBypassMode = () => {
  if (typeof window === 'undefined') return false;
  const p = new URLSearchParams(window.location.search);
  return p.has('test') || p.has('dev') || p.has('skip');
};

const makeTestProfile = (): UserProfile => ({
  id: 'test-user',
  name: 'Testathlet',
  experienceLevel: 'INTERMEDIATE',
  goal: 'SKILL_ACQUISITION',
  currentNeuralCapacity: 100,
  onboardingComplete: true,
  preferredLanguage: 'DE',
  injuryHistory: [],
  weight: 75,
  height: 180,
  armSpan: 180,
  torsoLength: 70,
});

// --- Types ---
interface WorkoutSession {
  date: string;
  pain: number;
  ql: number;
  glute: number;
  fear: number;
  workout: string;
}

interface Exercise {
  id: string;
  name: string;
  type: string;
  default_sets: number;
  default_reps_or_hold: string;
  zns_impact_multiplier: number;
  markers: {
    muscleGroup: string;
    primaryMarkers: string[];
    jointAngles: Record<string, number>;
  };
  science: {
    ssc_target_volume?: string;
    push_pull_ratio?: string;
    optimal_intensity: string;
    cue: string;
  };
}

// --- Exercise Database (loaded from exercises.json) ---
const EXERCISE_DATABASE: Exercise[] = exercisesData.exercises as unknown as Exercise[];

export default function App() {
  // --- UI Layer Shell (4 Tabs) ---
  const [activeTab, setActiveTab] = React.useState<'coach' | 'logbook' | 'database' | 'overview'>('logbook');

  // --- Profile State ---
  const [profile, setProfile] = React.useState<UserProfile | null>(() => {
    const raw = localStorage.getItem('atlas_user_profile');
    if (raw) return JSON.parse(raw);
    if (isBypassMode()) return makeTestProfile();
    return null;
  });

  // --- API Configuration & Local Storage ---
  const [apiKey, setApiKey] = React.useState(() => {
    return localStorage.getItem('atlas_gemini_api_key') || localStorage.getItem('sascha_gemini_api_key') || '';
  });
  
  const [history, setHistory] = React.useState<WorkoutSession[]>(() => {
    // Load from LogbookService domain engine
    const sessions = LogbookService.loadSessions();
    if (sessions.length > 0) {
      return sessions.map(s => {
        const date = new Date(s.timestamp).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
        const maxImpact = s.logs.length > 0 ? Math.max(...s.logs.map(l => l.znsImpact)) : 0;
        return {
          date,
          pain: Math.min(maxImpact, 10),
          ql: 0,
          glute: 0,
          fear: 0,
          workout: Object.keys(s.exerciseStats)[0] || 'session'
        } as WorkoutSession;
      });
    }
    // Fallback: legacy localStorage
    const raw = localStorage.getItem('sascha_rehab_history');
    if (raw) {
      try { return JSON.parse(raw); } catch { return []; }
    }
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem('sascha_rehab_history', JSON.stringify(history));
  }, [history]);

  // --- Onboarding / Athlete Metrics ---
  const [bodyweight, setBodyweight] = React.useState(() => profile?.weight?.toString() || '75');
  const [lufLevel, setLufLevel] = React.useState(() => profile?.experienceLevel || 'INTERMEDIATE');
  const [injuryHistory, setInjuryHistory] = React.useState(() => profile?.injuryHistory?.join(', ') || 'Keine');

  React.useEffect(() => {
    if (profile) {
      setBodyweight(profile.weight.toString());
      setLufLevel(profile.experienceLevel);
      setInjuryHistory(profile.injuryHistory.join(', ') || 'Keine');
    }
  }, [profile]);

  // --- Active Cycle State ---
  const [currentWeek, setCurrentWeek] = React.useState(2); // Week 1-4
  const [currentMeso, setCurrentMeso] = React.useState(1);

  // --- Physical Assessment States (Sliders) ---
  const [statusPain, setStatusPain] = React.useState(2);
  const [statusQl, setStatusQl] = React.useState(3);
  const [statusGlute, setStatusGlute] = React.useState(7);
  const [fearLevel, setFearLevel] = React.useState(1);

  // --- Active Workout State (Logbuch) ---
  const [selectedDay, setSelectedDay] = React.useState<'tag1' | 'tag2' | 'tag3'>('tag1');
  const [prepState, setPrepState] = React.useState({ p1: false, p2: false, p3: false });
  const [plancheProgIndex, setPlancheProgIndex] = React.useState(1); // Default Advanced Tuck
  const [flProgIndex, setFlProgIndex] = React.useState(1); // Default Advanced Tuck FL
  
  // Real-Time Set input logger
  const [loggedSets, setLoggedSets] = React.useState<Record<string, { repsOrTut: string; weight: string; pain: string; rpe: string }>>({});

  // Domain engine instances & set-tracking
  const sessionManager = SessionManager.getInstance();
  const loggedSetKeys = React.useRef<Set<string>>(new Set());
  const sessionStartedRef = React.useRef(false);
  
  // ZNS Fatigue Metrics & Kill-Switch (derived from ZNSManager: 100 = fresh → 0 = exhausted)
  const [znsFatigue, setZnsFatigue] = React.useState(() => 100 - ZNSManager.getCurrentScore());
  const [killSwitchTriggered, setKillSwitchTriggered] = React.useState(false);
  const [stopAlertText, setStopAlertText] = React.useState('');

  // Daily elapsed session time
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [sessionActive, setSessionActive] = React.useState(false);

  React.useEffect(() => {
    let interval: number;
    if (sessionActive && !killSwitchTriggered) {
      interval = window.setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionActive, killSwitchTriggered]);

  // Sync React state with SessionManager domain engine
  React.useEffect(() => {
    const unsubscribe = sessionManager.subscribe((state) => {
      setKillSwitchTriggered(state.isLocked);
      setZnsFatigue(100 - ZNSManager.getCurrentScore());
    });
    return unsubscribe;
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- Real-time set logging via SessionManager domain engine ---
  const handleSetLogChange = (exerciseId: string, setIdx: number, field: 'repsOrTut' | 'weight' | 'pain' | 'rpe', value: string) => {
    const key = `${exerciseId}-s${setIdx}`;
    const updated = {
      ...loggedSets,
      [key]: {
        ...((loggedSets[key]) || { repsOrTut: '', weight: '', pain: '0', rpe: '7' }),
        [field]: value
      }
    };
    setLoggedSets(updated);

    // Process through SessionManager domain engine when reps are entered
    const setData = updated[key];
    const repsOrTutNum = parseInt(setData.repsOrTut) || 0;

    // Only log a set once — when reps are first entered
    if (!loggedSetKeys.current.has(key) && repsOrTutNum > 0) {
      loggedSetKeys.current.add(key);

      const exercise = EXERCISE_DATABASE.find(e => e.id === exerciseId);
      const exerciseType = exercise?.type || 'STRENGTH';

      const exerciseSet: ExerciseSet = {
        id: key,
        exerciseId,
        reps: repsOrTutNum,
        weight: parseFloat(setData.weight) || 0,
        tut: repsOrTutNum,
        intensity: parseInt(setData.rpe) || 7,
        painLevel: parseInt(setData.pain) || 0,
      };

      const result = sessionManager.logSet(exerciseSet, exerciseType);

      // Sync stop alert from engine result (znsFatigue & killSwitch handled by subscription)
      if (result.status === 'STOP') {
        setStopAlertText(`🛑 NEURAL STOP-ALERT: ${result.message}`);
      } else if (result.status === 'WARNING') {
        setStopAlertText(`⚠️ ${result.message}`);
      }
    }
  };

  // --- Reset ZNS / Manual Bypass ---
  const resetZnsBremse = () => {
    sessionManager.initializeSession();
    loggedSetKeys.current.clear();
    setLoggedSets({});
    setStopAlertText('');
  };

  // --- Atem-Coach (3-Schritt-IAP) State ---
  const [isBreathing, setIsBreathing] = React.useState(false);
  const [breathPhase, setBreathPhase] = React.useState<1 | 2 | 3>(1); // 1: Ein, 2: Aus/Zip, 3: Brace
  const [breathMs, setBreathMs] = React.useState(0);

  React.useEffect(() => {
    let interval: number;
    if (isBreathing) {
      interval = window.setInterval(() => {
        setBreathMs(prev => {
          let limit = 4000;
          if (breathPhase === 2) limit = 6000;
          if (breathMs >= limit - 100) {
            setBreathPhase(p => ((p % 3) + 1) as 1 | 2 | 3);
            return 0;
          }
          return prev + 100;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isBreathing, breathPhase, breathMs]);

  // --- AI Coach Chat State ---
  const [chatHistory, setChatHistory] = React.useState<Array<{ role: 'user' | 'model'; text: string }>>(() => [
    { role: 'model', text: `Hallo ${profile?.name || 'Sascha'}! Ich bin dein ATLAS AI Coach. Ich kenne deinen personalisierten Trainingsplan und alle Details der ATLAS_KNOWLEDGE_BASE (SSC 60s TUT, PAP Warm-up, ZNS 72h Erholung). Wie kann ich dir heute bei deiner Ausführung helfen?` }
  ]);
  const [chatInput, setChatInput] = React.useState('');
  const [chatLoading, setChatLoading] = React.useState(false);

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    if (!apiKey) {
      setChatHistory(prev => [...prev, { role: 'model', text: '⚠️ Bitte trage zuerst deinen Gemini API-Key im Overview-Tab / Einstellungen ein, um mit dem Coach zu sprechen.' }]);
      setChatLoading(false);
      return;
    }

    const systemPrompt = `Du bist der ATLAS AI Coach. Du trainierst ${profile?.name || 'Sascha'} (${bodyweight}kg, ${profile?.height || 185}cm, Armspannweite ${profile?.armSpan || 185}cm, Rumpflänge ${profile?.torsoLength || 70}cm). Er hat das Skill Level ${lufLevel} und folgende Einschränkungen: ${injuryHistory}.
    Deine Antworten müssen evidenzbasiert, biomechanisch präzise und frei von überflüssiger Prosa sein.
    Wissen:
    - Planche: Fokus auf Scapula-Protraktion, PPT, runden Rücken, Ellbogenverriegelung.
    - Front Lever: Fokus auf Depression, Retraktion, offene Hüfte.
    - ZNS: 72h Erholungsfenster für isometrische Spitzenbelastungen.
    - Sweetspot: Steady State Cycle verlangt 60s Gesamt-TUT pro Skill-Einheit. RPE 8. Pausen 150s.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userMsg }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      });
      const data = await res.json();
      const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Entschuldigung, ich konnte keine Antwort generieren.';
      setChatHistory(prev => [...prev, { role: 'model', text: answer }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'model', text: 'Fehler bei der Kommunikation mit dem AI Coach. Überprüfe deinen API-Key.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  // --- Video Analysis & Pose Estimation ---
  const [selectedSkillForAnalysis, setSelectedSkillForAnalysis] = React.useState<'Planche' | 'Front Lever'>('Planche');
  const [videoFile, setVideoFile] = React.useState<File | null>(null);
  const [videoUrl, setVideoUrl] = React.useState<string | null>(null);
  const [isAnalyzingPose, setIsAnalyzingPose] = React.useState(false);
  const [poseAnalysisReport, setPoseAnalysisReport] = React.useState('');
  const [analysisProgress, setAnalysisProgress] = React.useState('');
  const videoInputRef = React.useRef<HTMLInputElement | null>(null);
  const videoPreviewRef = React.useRef<HTMLVideoElement | null>(null);

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setPoseAnalysisReport('');
    }
  };

  const handleVideoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setPoseAnalysisReport('');
    }
  };
  void handleVideoDrop; // ready for drag-and-drop UI

  const startVideoAnalysis = async () => {
    if (!videoFile) {
      alert("Bitte lade zuerst ein Video der Ausführung hoch.");
      return;
    }
    setIsAnalyzingPose(true);
    setPoseAnalysisReport('');
    setAnalysisProgress('Initialisiere Video-KI Engine...');

    // Use the real VisionInterface service (MediaPipe + biomechanical analysis)
    try {
      const exerciseId = selectedSkillForAnalysis === 'Planche' ? 'planche-hold' : 'fl-hold';
      const { VisionInterface } = await import('./services/VisionInterface');

      setAnalysisProgress('Extrahiere Keypoint-Koordinaten (MediaPipe)...');
      const result = await VisionInterface.analyzeVideo(
        videoFile,
        exerciseId
      );

      setAnalysisProgress('Generiere biomechanische Telemetrie...');
      const report = [
        `📊 Analyse-Ergebnis für ${selectedSkillForAnalysis}:`,
        `Overall Score: ${Math.round(result.overallScore * 100)}/100`,
        `Time Under Tension: ${result.tut}s / ${result.duration}s`,
        `Status: ${result.status}`,
        `PPT-Stabilität: ${result.pptStabilityScore}/100`,
        `Scapula-Stabilität: ${result.scapulaStabilityScore}/100`,
        ``,
        `⚠️ Gefundene Anomalien:`,
        ...result.anomalies.map(a => `  • ${a}`),
        ``,
        `🎯 Korrektur-Empfehlungen:`,
        ...result.corrections.map((c, i) => `  ${i + 1}. ${c}`),
      ].join('\n');

      setPoseAnalysisReport(report);
    } catch (e) {
      console.error('[VisionInterface] Analyse-Fehler:', e);
      setPoseAnalysisReport(
        `❌ Analyse fehlgeschlagen: ${e instanceof Error ? e.message : 'Unbekannter Fehler'}.\n\nTipp: Stelle sicher, dass eine Internetverbindung besteht (MediaPipe wird aus dem CDN geladen). Das Video muss im Browser abspielbar sein (MP4/WebM).`
      );
    } finally {
      setIsAnalyzingPose(false);
      setAnalysisProgress('');
    }
  };

  // --- Save Workout Log entry ---
  const saveWorkout = () => {
    // End and persist session via domain engines
    sessionManager.endSession();
    LogbookService.saveSession(sessionManager.getSessionStats());
    sessionManager.initializeSession();
    loggedSetKeys.current.clear();
    sessionStartedRef.current = false;

    const newSession: WorkoutSession = {
      date: new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
      pain: statusPain,
      ql: statusQl,
      glute: statusGlute,
      fear: fearLevel,
      workout: selectedDay
    };
    setHistory(prev => [...prev.slice(-6), newSession]);
    setLoggedSets({});
    setElapsedSeconds(0);
    setSessionActive(false);
    setStopAlertText('');
    alert("Trainingseinheit erfolgreich archiviert und ZNS kalibriert!");
  };

  // --- Exercises per active day (dynamisch aus EXERCISE_DATABASE + Profil) ---
  const getExercisesForDay = () => {
    const bw = parseInt(bodyweight) || profile?.weight || 75;
    const level = lufLevel || profile?.experienceLevel || 'INTERMEDIATE';

    // Hilfsfunktion: Suche Übung aus der echten Datenbank
    const findEx = (id: string) => EXERCISE_DATABASE.find(e => e.id === id);

    // Hilfsfunktion: Berechne empfohlenes Zusatzgewicht aus Körpergewicht
    // (Advanced: ~55% BW bei Dips, ~45% BW bei Pull-ups; Intermediate: ~35%/25%)
    const calcWeight = (exerciseType: 'dip' | 'pullup') => {
      const factor = level === 'ADVANCED' || level === 'ELITE'
        ? (exerciseType === 'dip' ? 0.55 : 0.45)
        : level === 'BEGINNER'
          ? (exerciseType === 'dip' ? 0.15 : 0.10)
          : (exerciseType === 'dip' ? 0.35 : 0.25);
      return Math.round(bw * factor);
    };

    // Hilfsfunktion: Hole Cues aus Datenbank
    const cues = (id: string) => {
      const ex = findEx(id);
      return ex ? [ex.science.cue] : [];
    };

    // Hilfsfunktion: Hole Muskeln aus Datenbank
    const exMuscles = (id: string): string[] => {
      const ex = findEx(id);
      return ex ? [ex.markers.muscleGroup, ...ex.markers.primaryMarkers] : [];
    };

    // Hilfsfunktion: Hole ZNS-Faktor aus Datenbank
    const exZns = (id: string, fallback: string): string => {
      const ex = findEx(id);
      if (!ex) return fallback;
      return ex.zns_impact_multiplier >= 2.0 ? "Hoch" : ex.zns_impact_multiplier >= 1.8 ? "Mittel" : "Gering";
    };

    // Hilfsfunktion: Hole Name aus Datenbank
    const exName = (id: string, fallback: string) => findEx(id)?.name || fallback;

    if (selectedDay === 'tag1') {
      const dipWeight = calcWeight('dip');
      const plancheProg = PLANCHE_PROGRESSIONS[plancheProgIndex];
      return [
        { id: "wall-walk-hs", name: exName("wall-walk-hs", "Wall Walks & Handstand Hold"), target: "4 Sätze × 25s Hold | RPE 7.5", sets: 4, muscles: exMuscles("wall-walk-hs"), znsFactor: exZns("wall-walk-hs", "Mittel"), cues: cues("wall-walk-hs") },
        { id: "adv-planche", name: `${exName("adv-tuck-planche", "Advanced Tuck Planche Hold")} (${plancheProg.name})`, target: `Set 1 (Top-Set) · Ziel-TUT: ${plancheProg.ws[0]}-${plancheProg.ws[1]}s @ RPE 8`, sets: 4, muscles: exMuscles("adv-tuck-planche"), znsFactor: exZns("adv-tuck-planche", "Hoch"), cues: cues("adv-tuck-planche") },
        { id: "weighted-dips", name: exName("weighted-dips", "Weighted Dips (Ringe)"), target: `4 Sätze × 6 Reps +${dipWeight}kg @ RPE 8`, sets: 4, muscles: exMuscles("weighted-dips"), znsFactor: exZns("weighted-dips", "Hoch"), cues: cues("weighted-dips") },
        { id: "horizontal-rows", name: "Horizontal Inverted Rows", target: "4 Sätze × 12 Reps @ RIR 2", sets: 4, muscles: ["Latissimus", "Rhomboids", "Rear Delt"], znsFactor: "Mittel", cues: ["Scapula retrahieren", "Ellbogen zum Rumpf", "Tiefste Position kontrollieren"] }
      ];
    } else if (selectedDay === 'tag2') {
      return [
        { id: "pistol-squats", name: exName("pistol-squats", "Pistol Squats (Körpergewicht)"), target: "4 Sätze × 6-8 Reps je Seite @ RPE 8", sets: 4, muscles: exMuscles("pistol-squats"), znsFactor: exZns("pistol-squats", "Mittel"), cues: cues("pistol-squats") },
        { id: "nordic-curls", name: exName("nordic-curls", "Nordic Hamstring Curls"), target: "4 Sätze × 5 Reps @ RPE 9", sets: 4, muscles: exMuscles("nordic-curls"), znsFactor: exZns("nordic-curls", "Hoch"), cues: cues("nordic-curls") },
        { id: "dragon-flags", name: "Dragon Flags (exzentrisch)", target: "3 Sätze × 8 Reps (5s ablassen)", sets: 3, muscles: ["Rectus Abdominis", "Obliques"], znsFactor: "Hoch", cues: ["Hüfte gestreckt", "LWS flach", "5s exzentrisch"] },
        { id: "side-planks", name: "Side Planks (Anti-Lateral Flexion)", target: "3 Sätze × 45s je Seite", sets: 3, muscles: ["Obliques", "QL"], znsFactor: "Gering", cues: ["Hüfte hoch", "Gerade Linie", "Atmung stabil"] }
      ];
    } else {
      const pullupWeight = calcWeight('pullup');
      const flProg = FL_PROGRESSIONS[flProgIndex];
      return [
        { id: "half-lay-fl", name: `${exName("half-lay-fl", "Half-Lay Front Lever Hold")} (${flProg.name})`, target: `Set 1 (Top-Set) · Ziel-TUT: ${flProg.ws[0]}-${flProg.ws[1]}s @ RPE 8`, sets: 4, muscles: exMuscles("half-lay-fl"), znsFactor: exZns("half-lay-fl", "Hoch"), cues: cues("half-lay-fl") },
        { id: "weighted-pullups", name: exName("weighted-pullups", "Weighted Pull-Ups (Bar)"), target: `4 Sätze × 6 Reps +${pullupWeight}kg @ RPE 8`, sets: 4, muscles: exMuscles("weighted-pullups"), znsFactor: exZns("weighted-pullups", "Hoch"), cues: cues("weighted-pullups") },
        { id: "pike-pushups", name: "Pike Push-Ups (elevated)", target: "4 Sätze × 10-12 Reps @ RPE 8", sets: 4, muscles: ["Deltagruppe", "Triceps"], znsFactor: "Mittel", cues: ["Ellbogen nach vorne", "Kopf tiefer als Hände", "Kontrolliert ablassen"] },
        { id: "hollow-body", name: "Hollow Body Hold", target: "3 Sätze × 45s @ RPE 7", sets: 3, muscles: ["Rectus Abdominis", "Transversus"], znsFactor: "Gering", cues: ["LWS flach auf Boden", "Arme über Kopf", "Beine gestreckt"] }
      ];
    }
  };

  // --- Cue Modal State ---
  const [cueModalText, setCueModalText] = React.useState<string | null>(null);

  const triggerCueModal = (exName: string) => {
    const ex = EXERCISE_DATABASE.find(e => exName.toLowerCase().includes(e.name.toLowerCase()) || e.name.toLowerCase().includes(exName.toLowerCase()));
    if (ex) {
      setCueModalText(`💡 Biomechanische Cues für ${ex.name}:\n\n• ${ex.science.cue}`);
    } else {
      setCueModalText(`💡 Halte die Körperspannung aufrecht, richte das Becken auf (PPT) und vermeide ein Absinken des Rumpfes.`);
    }
  };

  if (!profile) {
    return <Onboarding onComplete={(p) => setProfile(p)} onSkip={() => setProfile(makeTestProfile())} />;
  }

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 flex flex-col md:flex-row pb-24 md:pb-0 overflow-x-hidden antialiased">
      
      {/* iOS Modal Overlays */}
      {cueModalText && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0f0f0f] border border-white/10 rounded-[28px] p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#f59e0b]">Ausführung & Cues</span>
              <button onClick={() => setCueModalText(null)} className="text-zinc-500 hover:text-white transition-all text-xs font-bold">✕</button>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">{cueModalText}</p>
            <button 
              onClick={() => setCueModalText(null)}
              className="w-full bg-[#f59e0b] hover:bg-amber-500 text-black font-black text-xs py-3 rounded-2xl transition-all"
            >
              Verstanden
            </button>
          </div>
        </div>
      )}

      {/* Kill-Switch Neural Stop Overlay */}
      {killSwitchTriggered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-red-950/90 backdrop-blur-xl">
          <div className="bg-[#0f0f0f] border border-red-500/30 rounded-[32px] p-8 max-w-md w-full shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-500 animate-pulse">
              <Lock size={32} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wider italic">NEURAL STOP-ALERT TRIGGERED</h2>
              <p className="text-xs text-zinc-400 mt-3 leading-relaxed">
                {stopAlertText}
              </p>
            </div>
            <div className="p-4 bg-red-950/20 rounded-2xl border border-red-500/20 text-[10px] text-zinc-500 leading-relaxed text-left">
              <strong>Klinische Direktive:</strong> Das Training wird temporär gesperrt. Führe 10 Minuten parasympathische Atemarbeit (4-7-8 Technik) durch. Führe die Iliopsoas-Dehnung (Banded Distraction) durch.
            </div>
            <div className="flex gap-2">
              <button 
                onClick={resetZnsBremse}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-black text-xs py-3.5 rounded-2xl uppercase tracking-wider transition-all"
              >
                Gefahr quittieren & ZNS Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col justify-between w-64 h-screen border-r border-white/5 bg-[#0a0a0a] fixed left-0 top-0 z-40 p-6">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#f59e0b] flex items-center justify-center shadow-lg shadow-[#f59e0b]/20 text-black font-black italic">A</div>
            <div>
              <h1 className="text-sm font-black text-white tracking-widest leading-none uppercase">ATLAS AI</h1>
              <p className="text-[7.5px] font-black text-[#f59e0b] uppercase tracking-[0.2em] mt-1">CALI COACH ATLAS v4.0 System</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5">
            {[
              { id: 'coach', label: 'AI Coach', icon: Bot },
              { id: 'logbook', label: 'Logbuch', icon: Dumbbell },
              { id: 'database', label: 'Datenbank', icon: BookOpen },
              { id: 'overview', label: 'Overview', icon: TrendingUp }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all text-left w-full ${
                    isActive 
                      ? 'text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/20 font-black'
                      : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5 font-semibold'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-[10px] uppercase tracking-wider">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-500 italic">{profile.name[0]}</div>
            <div>
              <div className="text-xs font-black text-white">{profile.name}</div>
              <div className="text-[8px] text-zinc-500 uppercase font-bold tracking-widest">{bodyweight}kg Bodyweight</div>
            </div>
          </div>
          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 pt-1 border-t border-white/5">
            <span>ZNS Status:</span>
            <span className={znsFatigue >= 80 ? 'text-red-500 font-bold' : 'text-emerald-400 font-bold'}>
              {znsFatigue >= 80 ? 'FATIGUED' : 'NOMINAL'}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-[#0A0A0A] px-6 py-4 flex justify-between items-center border-b border-white/5 sticky top-0 z-40 backdrop-blur-lg bg-opacity-80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#f59e0b] flex items-center justify-center shadow-md shadow-[#f59e0b]/20 text-black font-black text-xs italic">A</div>
          <div>
            <h1 className="text-xs font-black tracking-wider text-white uppercase leading-none">ATLAS COACH</h1>
            <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5">Woche {currentWeek} · Cycle {currentMeso}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 border px-3 py-1 rounded-full text-[9px] font-black uppercase ${
          killSwitchTriggered 
            ? 'bg-red-500/10 text-red-500 border-red-500/20' 
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${killSwitchTriggered ? 'bg-red-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
          {killSwitchTriggered ? 'STOP ACTIVE' : 'ZNS READY'}
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 z-40 flex justify-around items-center px-2 py-3 rounded-[24px] bg-[#0c0c0c]/85 border border-white/10 backdrop-blur-md shadow-[0_15px_40px_rgba(0,0,0,0.8)]">
        {[
          { id: 'coach', label: 'COACH', icon: Bot },
          { id: 'logbook', label: 'LOGBUCH', icon: Dumbbell },
          { id: 'database', label: 'DATABASE', icon: BookOpen },
          { id: 'overview', label: 'OVERVIEW', icon: TrendingUp }
        ].map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className="flex flex-col items-center justify-center flex-1 relative py-0.5 active:scale-95 transition-transform"
            >
              <Icon size={19} className={isActive ? 'text-[#f59e0b]' : 'text-zinc-500'} />
              <span className={`text-[8px] font-black tracking-wider uppercase mt-1 ${isActive ? 'text-[#f59e0b]' : 'text-zinc-500'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-[#f59e0b] shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Main App Workspace */}
      <main className="flex-1 md:ml-64 p-4 md:p-10 max-w-xl mx-auto w-full">
        
        {/* TAB 1: AI COACH */}
        {activeTab === 'coach' && (
          <section className="space-y-6">
            
            {/* Onboarding Overview pill */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-3">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-2">
                <UserCheck size={16} />
                Athleten-Profil & Anamnese
              </h3>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="bg-black/50 p-2.5 rounded-xl border border-white/5 text-center">
                  <span className="text-zinc-500 block mb-0.5 uppercase font-bold text-[8px]">Gewicht</span>
                  <span className="text-white font-mono font-black">{bodyweight} kg</span>
                </div>
                <div className="bg-black/50 p-2.5 rounded-xl border border-white/5 text-center">
                  <span className="text-zinc-500 block mb-0.5 uppercase font-bold text-[8px]">Skill Level</span>
                  <span className="text-[#f59e0b] font-black">{lufLevel}</span>
                </div>
                <div className="bg-black/50 p-2.5 rounded-xl border border-white/5 text-center">
                  <span className="text-zinc-500 block mb-0.5 uppercase font-bold text-[8px]">Meso-Cycle</span>
                  <span className="text-white font-mono font-black">M{currentMeso}-W{currentWeek}</span>
                </div>
              </div>
              <div className="p-3 bg-black/35 rounded-2xl border border-white/5 text-[9px] text-zinc-400">
                <span className="text-[7.5px] uppercase font-black text-zinc-500 block mb-1">Verletzungshistorie</span>
                {injuryHistory}
              </div>
            </div>

            {/* Pose-Estimation / Video feedback loop */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-4">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-1.5">
                <Sparkles size={16} />
                Vision-AI Videoanalyse
              </h3>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">Aktivität</label>
                  <select 
                    value={selectedSkillForAnalysis} 
                    onChange={e => setSelectedSkillForAnalysis(e.target.value as any)}
                    className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                  >
                    <option value="Planche">Planche Hold</option>
                    <option value="Front Lever">Front Lever Hold</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">Video Upload</label>
                  <input
                    type="file"
                    accept="video/*"
                    ref={videoInputRef}
                    onChange={handleVideoSelect}
                    className="hidden"
                  />
                  <button 
                    onClick={() => videoInputRef.current?.click()}
                    className={`w-full py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition-all flex items-center justify-center gap-2 ${
                      videoFile
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10'
                    }`}
                  >
                    <Upload size={14} />
                    {videoFile ? "Video geladen ✓" : "Upload Video"}
                  </button>
                </div>
              </div>

              {/* Video Preview */}
              {videoUrl && !isAnalyzingPose && (
                <div className="w-full rounded-2xl border border-white/10 overflow-hidden">
                  <video
                    ref={videoPreviewRef}
                    src={videoUrl}
                    controls
                    className="w-full max-h-[300px] object-contain bg-black"
                  />
                </div>
              )}

              {/* Analysis Progress */}
              {isAnalyzingPose && (
                <div className="w-full aspect-video bg-black/90 rounded-2xl border border-cyan-500/20 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-cyan-950/20 animate-pulse pointer-events-none" />
                  <div className="relative z-10 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin mx-auto" />
                    <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest block">{analysisProgress || 'Analysiere...'}</span>
                  </div>
                </div>
              )}

              {/* Analysis Trigger & Outputs */}
              {videoFile && !isAnalyzingPose && (
                <button 
                  onClick={startVideoAnalysis}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs py-3 rounded-2xl uppercase tracking-wider shadow-lg shadow-cyan-500/10 transition-all"
                >
                  Gelenkwinkel-Analyse starten
                </button>
              )}

              {poseAnalysisReport && (
                <div className="p-4 bg-cyan-950/15 border border-cyan-500/20 rounded-2xl text-[11px] text-zinc-300 leading-relaxed whitespace-pre-wrap font-semibold">
                  <span className="text-[9px] text-cyan-400 uppercase font-black tracking-widest block mb-1">Biomechanischer Vision Report</span>
                  {poseAnalysisReport}
                </div>
              )}
            </div>

            {/* AI Coach Chat Box */}
            <div className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 flex flex-col h-[380px]">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
                <Bot size={16} />
                Atlas AI Chatbot
              </h3>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-[11px] leading-relaxed no-scrollbar">
                {chatHistory.map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                      m.role === 'user' 
                        ? 'bg-[#f59e0b]/10 border border-[#f59e0b]/20 text-[#f59e0b] rounded-tr-none' 
                        : 'bg-white/5 border border-white/5 text-zinc-300 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white/5 border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none text-zinc-500 animate-pulse font-mono">
                      Analysiere biomechanische Quellen...
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="flex gap-2 mt-4 pt-3 border-t border-white/5">
                <input 
                  type="text" 
                  placeholder="Frage den Coach zum Plan..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') sendChatMessage(); }}
                  className="flex-1 bg-black border border-white/10 rounded-xl px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                />
                <button 
                  onClick={sendChatMessage}
                  className="p-2.5 rounded-xl bg-[#f59e0b] text-black hover:bg-amber-500 transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>

          </section>
        )}

        {/* TAB 2: LOGBUCH */}
        {activeTab === 'logbook' && (
          <section className="space-y-6">
            
            {/* Active session indicators */}
            <div className="flex justify-between items-center bg-[#0C0C0C] border border-white/5 p-4 rounded-3xl">
              <div>
                <span className="text-[8px] text-zinc-500 uppercase tracking-widest block font-bold">Session Timer</span>
                <span className="text-lg font-mono font-black text-white flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full bg-[#f59e0b] ${sessionActive ? 'animate-pulse' : ''}`}></span>
                  {formatTime(elapsedSeconds)}
                </span>
              </div>
              <button 
                onClick={() => {
                  if (!sessionActive && !sessionStartedRef.current) {
                    sessionManager.initializeSession();
                    loggedSetKeys.current.clear();
                    setStopAlertText('');
                    sessionStartedRef.current = true;
                  }
                  setSessionActive(!sessionActive);
                }}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                  sessionActive 
                    ? 'bg-rose-500/25 border border-rose-500/30 text-rose-400' 
                    : 'bg-[#f59e0b] text-black shadow-lg shadow-[#f59e0b]/20'
                }`}
              >
                {sessionActive ? 'Pausieren' : 'Starten'}
              </button>
            </div>

            {/* Day Routine Selector */}
            <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-black rounded-2xl border border-white/5">
              {[
                { id: 'tag1', label: 'Tag 1: Push' },
                { id: 'tag2', label: 'Tag 2: Legs' },
                { id: 'tag3', label: 'Tag 3: Pull' }
              ].map(d => (
                <button 
                  key={d.id}
                  onClick={() => setSelectedDay(d.id as any)}
                  className={`py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${
                    selectedDay === d.id 
                      ? 'bg-white/5 border border-white/10 text-[#f59e0b]' 
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {/* Daily Prep section with Atem-Coach */}
            <div className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-4">
              <details className="group">
                <summary className="flex justify-between items-center text-xs font-black uppercase text-zinc-400 cursor-pointer list-none">
                  <span className="flex items-center gap-2">
                    <Wind size={15} className="text-[#f59e0b]" />
                    Daily Prep & Atem-Coach (IAP)
                  </span>
                  <span className="transition-transform group-open:rotate-90 text-zinc-500">▶</span>
                </summary>
                
                <div className="mt-4 space-y-4">
                  {/* Daily Prep Checklist */}
                  <div className="space-y-2">
                    {[
                      { id: 'p1', t: "Zwerchfell-Atmung (2 Min.)", sub: "Senkt faszialen Psoas-Grundtonus." },
                      { id: 'p2', t: "Psoas-Pendel (1 Min/Seite)", sub: "Nutzt Schwerkraft zur Entlastung des Hüftkopfes." },
                      { id: 'p3', t: "Plantar Release (2 Min.)", sub: "Löst die Superficial Back Line an der Fußsohle." }
                    ].map(item => (
                      <label key={item.id} className={`flex items-start gap-3 p-3 rounded-2xl cursor-pointer border transition-all ${
                        prepState[item.id as keyof typeof prepState] 
                          ? 'bg-[#f59e0b]/10 border-[#f59e0b]/20 text-[#f59e0b]' 
                          : 'bg-black/40 border-white/5 hover:bg-white/[0.02]'
                      }`}>
                        <input 
                          type="checkbox" 
                          checked={prepState[item.id as keyof typeof prepState]}
                          onChange={() => setPrepState(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof prev] }))}
                          className="w-5 h-5 rounded border-white/10 bg-black text-[#f59e0b] focus:ring-0 mt-0.5"
                        />
                        <div>
                          <span className="text-xs font-black text-zinc-200 block leading-tight">{item.t}</span>
                          <span className="text-[9px] text-zinc-500 block mt-1">{item.sub}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Atem-Coach pulsing circle visualizer */}
                  <div className="p-5 bg-black/60 rounded-2xl border border-white/5 flex flex-col items-center">
                    <div 
                      className={`relative w-36 h-36 rounded-full bg-zinc-950 border-4 flex flex-col items-center justify-center transition-all duration-1000 ${
                        isBreathing 
                          ? breathPhase === 1 
                            ? 'border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-105' 
                            : breathPhase === 2 
                              ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] scale-90' 
                              : 'border-[#f59e0b] shadow-[0_0_25px_rgba(245,158,11,0.4)] scale-100'
                          : 'border-zinc-800'
                      }`}
                    >
                      <Wind size={24} className={isBreathing ? breathPhase === 1 ? 'text-cyan-400' : breathPhase === 2 ? 'text-emerald-400' : 'text-[#f59e0b]' : 'text-zinc-600'} />
                      <span className="text-[10px] font-black uppercase text-white mt-1.5">
                        {isBreathing ? breathPhase === 1 ? 'Ein' : breathPhase === 2 ? 'Aus & Zip' : 'Brace' : 'Atem-Coach'}
                      </span>
                      <span className="text-[9px] text-zinc-500 font-mono mt-0.5">
                        {isBreathing ? `${(breathMs / 1000).toFixed(1)}s` : 'Bereit'}
                      </span>
                    </div>

                    <button 
                      onClick={() => { setIsBreathing(!isBreathing); setBreathMs(0); setBreathPhase(1); }}
                      className="mt-4 px-6 py-2 bg-[#f59e0b] hover:bg-amber-500 text-black font-black text-[10px] uppercase rounded-full tracking-wider transition-all"
                    >
                      {isBreathing ? 'Stoppen' : 'IAP Taktung Starten'}
                    </button>
                  </div>
                </div>
              </details>
            </div>

            {/* Rehab & Pain Assessment sliders before workout logging */}
            <div className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-4">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-1.5">
                <Activity size={15} />
                Subjektive Belastungs- & Schmerzmatrix
              </h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase mb-1">
                    <span className="text-zinc-400">Leistenschmerz</span>
                    <span className={statusPain >= 7 ? 'text-red-500' : 'text-zinc-300'}>{statusPain}/10</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" value={statusPain} onChange={e => setStatusPain(Number(e.target.value))}
                    className="w-full accent-[#f59e0b] bg-zinc-800 h-1 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase mb-1">
                    <span className="text-zinc-400">QL-Spannung (LWS links)</span>
                    <span className="text-zinc-300">{statusQl}/10</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" value={statusQl} onChange={e => setStatusQl(Number(e.target.value))}
                    className="w-full accent-[#f59e0b] bg-zinc-800 h-1 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase mb-1">
                    <span className="text-zinc-400">Gluteal-Aktivierung</span>
                    <span className="text-zinc-300">{statusGlute}/10</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" value={statusGlute} onChange={e => setStatusGlute(Number(e.target.value))}
                    className="w-full accent-[#f59e0b] bg-zinc-800 h-1 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase mb-1">
                    <span className="text-zinc-400">Angst-Regler (Fear metric)</span>
                    <span className="text-zinc-300">{fearLevel}/10</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" value={fearLevel} onChange={e => setFearLevel(Number(e.target.value))}
                    className="w-full accent-[#f59e0b] bg-zinc-800 h-1 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Progression calculators for Skills */}
            {selectedDay === 'tag1' && (
              <div className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-4">
                <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-1.5">
                  <Info size={15} />
                  Steady State Planche Level
                </h3>
                <select 
                  value={plancheProgIndex}
                  onChange={e => setPlancheProgIndex(Number(e.target.value))}
                  className="w-full bg-black border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                >
                  {PLANCHE_PROGRESSIONS.map((p, idx) => (
                    <option key={p.name} value={idx}>{p.name}</option>
                  ))}
                </select>
                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 text-[9px] text-zinc-400 space-y-1 font-semibold leading-relaxed">
                  <div className="flex justify-between"><span className="text-zinc-500">Sweetspot TUT:</span> <span className="text-white font-bold">{PLANCHE_PROGRESSIONS[plancheProgIndex].ws[0]}-{PLANCHE_PROGRESSIONS[plancheProgIndex].ws[1]}s</span></div>
                  <div className="flex justify-between"><span className="text-zinc-500">Bandstärke:</span> <span className="text-amber-500 font-bold">{PLANCHE_PROGRESSIONS[plancheProgIndex].band}</span></div>
                  <div><span className="text-zinc-500 block mb-0.5">Test-Trigger:</span> <span className="text-white">{PLANCHE_PROGRESSIONS[plancheProgIndex].trigger}</span></div>
                </div>
              </div>
            )}

            {selectedDay === 'tag3' && (
              <div className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-4">
                <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-1.5">
                  <Info size={15} />
                  Steady State Front Lever Level
                </h3>
                <select 
                  value={flProgIndex}
                  onChange={e => setFlProgIndex(Number(e.target.value))}
                  className="w-full bg-black border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                >
                  {FL_PROGRESSIONS.map((f, idx) => (
                    <option key={f.name} value={idx}>{f.name}</option>
                  ))}
                </select>
                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 text-[9px] text-zinc-400 space-y-1 font-semibold leading-relaxed">
                  <div className="flex justify-between"><span className="text-zinc-500">Sweetspot TUT:</span> <span className="text-white font-bold">{FL_PROGRESSIONS[flProgIndex].ws[0]}-{FL_PROGRESSIONS[flProgIndex].ws[1]}s</span></div>
                  <div className="flex justify-between"><span className="text-zinc-500">Bandstärke:</span> <span className="text-cyan-400 font-bold">{FL_PROGRESSIONS[flProgIndex].band}</span></div>
                  <div><span className="text-zinc-500 block mb-0.5">Test-Trigger:</span> <span className="text-white">{FL_PROGRESSIONS[flProgIndex].trigger}</span></div>
                </div>
              </div>
            )}

            {/* Set Logging Matrix */}
            <div className="space-y-4">
              {getExercisesForDay().map((ex) => (
                <div key={ex.name} className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-4 relative overflow-hidden">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-tight">{ex.name}</h4>
                      <span className="text-[9.5px] text-zinc-500 font-bold block mt-1 uppercase">{ex.target}</span>
                    </div>
                    <button 
                      onClick={() => triggerCueModal(ex.name)}
                      className="text-[9px] font-black text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/20 px-3 py-1 rounded-full hover:bg-[#f59e0b]/20 transition-all"
                    >
                      CUES
                    </button>
                  </div>

                  <div className="space-y-2">
                    {Array.from({ length: ex.sets }).map((_, setIdx) => {
                      const key = `${ex.id}-s${setIdx}`;
                      const currentSetLog = loggedSets[key] || { repsOrTut: '', weight: '', pain: '0', rpe: '7' };
                      return (
                        <div key={setIdx} className="grid grid-cols-5 items-center gap-2">
                          <span className="text-[9px] font-mono text-zinc-600">S{setIdx + 1}</span>
                          
                          <input 
                            type="text"
                            placeholder="Sec/Reps"
                            value={currentSetLog.repsOrTut}
                            onChange={e => handleSetLogChange(ex.id, setIdx, 'repsOrTut', e.target.value)}
                            className="bg-black border border-white/10 rounded-xl py-2 px-1 text-center text-[10px] text-white focus:outline-none focus:border-[#f59e0b]"
                          />
                          
                          <input 
                            type="text"
                            placeholder="Gewicht"
                            value={currentSetLog.weight}
                            onChange={e => handleSetLogChange(ex.id, setIdx, 'weight', e.target.value)}
                            className="bg-black border border-white/10 rounded-xl py-2 px-1 text-center text-[10px] text-white focus:outline-none focus:border-[#f59e0b]"
                          />

                          <input 
                            type="text"
                            placeholder="RPE"
                            value={currentSetLog.rpe}
                            onChange={e => handleSetLogChange(ex.id, setIdx, 'rpe', e.target.value)}
                            className="bg-black border border-white/10 rounded-xl py-2 px-1 text-center text-[10px] text-white focus:outline-none focus:border-[#f59e0b]"
                          />

                          <div className="flex flex-col items-center">
                            <span className="text-[7.5px] text-zinc-500 uppercase font-black mb-1">Pain: {currentSetLog.pain}</span>
                            <input 
                              type="range"
                              min="0"
                              max="10"
                              value={currentSetLog.pain}
                              onChange={e => handleSetLogChange(ex.id, setIdx, 'pain', e.target.value)}
                              className="w-full accent-red-500 h-1 rounded-lg"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Save Button */}
            <button 
              onClick={saveWorkout}
              className="w-full bg-[#f59e0b] hover:bg-amber-500 text-black font-black text-xs py-4 rounded-3xl uppercase tracking-widest shadow-xl shadow-[#f59e0b]/10 hover:shadow-[#f59e0b]/20 hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              Einheit speichern & synchronisieren
            </button>
          </section>
        )}

        {/* TAB 3: DATABASE */}
        {activeTab === 'database' && (
          <section className="space-y-6">
            
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest mb-1.5">Biomechanische Übungsdatenbank</h3>
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                Jede Übung ist mit Zielgelenken, Zielmuskeln und ZNS-Fatigue-Faktor getaggt. Inklusive Video-Sync Option.
              </p>
            </div>

            {/* Exercise List */}
            <div className="space-y-4">
              {EXERCISE_DATABASE.map(ex => (
                <div key={ex.id} className="bg-[#0C0C0C] border border-white/5 rounded-3xl p-5 space-y-3.5">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-tight">{ex.name}</h4>
                      <span className={`inline-block text-[8px] font-black uppercase mt-1 px-2.5 py-0.5 rounded-full ${
                        ex.type === 'ISOMETRIC' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : ex.type === 'STRENGTH' 
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {ex.type}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] text-zinc-500 uppercase block font-bold">ZNS-Faktor</span>
                      <span className={`text-[10px] font-black uppercase ${ex.zns_impact_multiplier >= 2.0 ? 'text-red-500' : ex.zns_impact_multiplier >= 1.8 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        ×{ex.zns_impact_multiplier}
                      </span>
                    </div>
                  </div>

                  <div className="text-[10.5px] text-zinc-400 leading-relaxed pt-2 border-t border-white/5 space-y-2">
                    <div><span className="text-zinc-500 font-bold uppercase text-[9px] mr-1">Gelenkwinkel:</span> {Object.entries(ex.markers.jointAngles).map(([joint, angle]) => `${joint} ${angle}°`).join(', ')}</div>
                    <div><span className="text-zinc-500 font-bold uppercase text-[9px] mr-1">Muskeln:</span> {ex.markers.muscleGroup} · {ex.markers.primaryMarkers.join(', ')}</div>
                    <div><span className="text-zinc-500 font-bold uppercase text-[9px] mr-1">Intensität:</span> {ex.science.optimal_intensity}{ex.science.ssc_target_volume ? ` · Ziel-Volumen: ${ex.science.ssc_target_volume}` : ex.science.push_pull_ratio ? ` · Push/Pull: ${ex.science.push_pull_ratio}` : ''}</div>
                    <div className="bg-black/40 p-3 rounded-2xl border border-white/5 space-y-1">
                      <span className="text-[#f59e0b] font-black text-[9px] uppercase tracking-wide block">Ausführung Cue</span>
                      <div className="text-[9.5px] text-zinc-400 flex items-start gap-1">
                        <span className="text-[#f59e0b] mt-0.5">•</span>
                        <span>{ex.science.cue}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </section>
        )}

        {/* TAB 4: OVERVIEW & DASHBOARD */}
        {activeTab === 'overview' && (
          <section className="space-y-6">
            
            {/* Cycle Periodization status */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-4">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest">Aktiver Mesozyklus-Status</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/50 p-4 rounded-2xl border border-white/5 relative overflow-hidden">
                  <span className="text-[9px] text-zinc-500 uppercase font-black block">Periode</span>
                  <span className="text-lg font-black text-white block mt-1 italic">Akkumulation</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[9px] text-amber-500 font-bold">Woche</span>
                    <input 
                      type="number" min="1" max="4" value={currentWeek} 
                      onChange={e => setCurrentWeek(Math.max(1, Math.min(4, Number(e.target.value))))}
                      className="bg-black border border-white/10 rounded-md w-12 text-center text-xs text-white"
                    />
                    <span className="text-[9px] text-zinc-500">von 4</span>
                  </div>
                </div>
                
                <div className="bg-black/50 p-4 rounded-2xl border border-white/5 relative overflow-hidden">
                  <span className="text-[9px] text-zinc-500 uppercase font-black block">Deload Status</span>
                  <span className={`text-lg font-black block mt-1 italic ${currentWeek === 4 ? 'text-red-500' : 'text-zinc-500'}`}>
                    {currentWeek === 4 ? 'DELOAD AKTIV' : 'INAKTIV'}
                  </span>
                  <span className="text-[9px] text-zinc-500 font-bold block mt-1">Nächster in {4 - currentWeek} Wochen</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-zinc-400 font-bold">Wochenfortschritt</span>
                  <span className="text-white font-mono font-bold">{(currentWeek / 4) * 100}%</span>
                </div>
                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="bg-[#f59e0b] h-full transition-all duration-300"
                    style={{ width: `${(currentWeek / 4) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Live SVG Graph for Pain vs Glute-Activation */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-4">
              <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest">ZNS- und Schmerzkurve (Letzte 7 Sessions)</h3>
              
              <div className="w-full h-40 bg-black rounded-2xl border border-white/5 p-4 flex items-center justify-center relative">
                {history.length === 0 ? (
                  <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">Keine Telemetriedaten vorhanden.</span>
                ) : (
                  <svg className="w-full h-full" viewBox="0 0 300 120">
                    <line x1="20" y1="20" x2="280" y2="20" stroke="#1c1c1c" strokeDasharray="3,3" />
                    <line x1="20" y1="60" x2="280" y2="60" stroke="#1c1c1c" strokeDasharray="3,3" />
                    <line x1="20" y1="100" x2="280" y2="100" stroke="#2c2c2c" />

                    {(() => {
                      const dx = 260 / Math.max(1, history.length - 1);
                      const painPts: string[] = [];
                      const glutePts: string[] = [];
                      
                      history.forEach((h, idx) => {
                        const x = 20 + idx * dx;
                        const yPain = 100 - (h.pain / 10) * 80;
                        const yGlute = 100 - (h.glute / 10) * 80;
                        painPts.push(`${x},${yPain}`);
                        glutePts.push(`${x},${yGlute}`);
                      });

                      return (
                        <>
                          <polyline fill="none" stroke="#ef4444" strokeWidth="2.5" points={painPts.join(' ')} strokeLinecap="round" />
                          {painPts.map((p, idx) => {
                            const [x, y] = p.split(',');
                            return <circle key={idx} cx={x} cy={y} r="4" fill="#ef4444" />;
                          })}

                          <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={glutePts.join(' ')} strokeLinecap="round" />
                          {glutePts.map((g, idx) => {
                            const [x, y] = g.split(',');
                            return <circle key={idx} cx={x} cy={y} r="4" fill="#10b981" />;
                          })}

                          {history.map((h, idx) => {
                            const x = 20 + idx * dx;
                            return (
                              <text key={idx} x={x} y="115" fill="#555" fontSize="8" textAnchor="middle" fontWeight="bold">
                                {h.date}
                              </text>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                )}
              </div>

              <div className="flex justify-between text-[9px] text-zinc-500 px-1 font-black uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Schmerzlevel Leiste</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Gluteal-Aktivierung</span>
              </div>
            </div>

            {/* Profile Settings */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-4">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-2">
                <UserCheck size={16} />
                Profileinstellungen & Anamnese
              </h3>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">Gewicht (kg)</label>
                    <input 
                      type="text" value={bodyweight} onChange={e => setBodyweight(e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">Mesozyklus</label>
                    <input 
                      type="number" value={currentMeso} onChange={e => setCurrentMeso(Number(e.target.value))}
                      className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">LUF-Level</label>
                  <select 
                    value={lufLevel} onChange={e => setLufLevel(e.target.value as any)}
                    className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="ELITE">Elite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] text-zinc-500 uppercase font-black mb-1.5">Verletzungshistorie & Einschränkungen</label>
                  <textarea 
                    value={injuryHistory} onChange={e => setInjuryHistory(e.target.value)} rows={3}
                    className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b] resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Performance Telemetry */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-3">
              <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest">Leistungs-Kennzahlen</h3>
              <div className="space-y-2 text-[10.5px] font-semibold text-zinc-400">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span>Planche 1RM:</span>
                  <span className="text-white font-mono">{PLANCHE_PROGRESSIONS[plancheProgIndex].name} ({PLANCHE_PROGRESSIONS[plancheProgIndex].ws[0]}-{PLANCHE_PROGRESSIONS[plancheProgIndex].ws[1]}s)</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span>Front Lever 1RM:</span>
                  <span className="text-white font-mono">{FL_PROGRESSIONS[flProgIndex].name} ({FL_PROGRESSIONS[flProgIndex].ws[0]}-{FL_PROGRESSIONS[flProgIndex].ws[1]}s)</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span>Weighted Dips:</span>
                  <span className="text-white font-mono">+{Math.round((parseInt(bodyweight) || profile?.weight || 75) * (lufLevel === 'ADVANCED' || lufLevel === 'ELITE' ? 0.55 : lufLevel === 'BEGINNER' ? 0.15 : 0.35))}kg @ 4x6</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Weighted Pull-Ups:</span>
                  <span className="text-white font-mono">+{Math.round((parseInt(bodyweight) || profile?.weight || 75) * (lufLevel === 'ADVANCED' || lufLevel === 'ELITE' ? 0.45 : lufLevel === 'BEGINNER' ? 0.10 : 0.25))}kg @ 4x6</span>
                </div>
              </div>
            </div>

            {/* API Settings */}
            <div className="bg-[#0C0C0C] border border-white/5 p-5 rounded-3xl space-y-4">
              <h3 className="text-xs font-black uppercase text-[#f59e0b] tracking-widest flex items-center gap-2">
                <Key size={15} />
                Gemini API Einstellungen
              </h3>
              <input 
                type="password" 
                placeholder="AI Studio Key eintragen..." 
                value={apiKey}
                onChange={e => {
                  setApiKey(e.target.value);
                  localStorage.setItem('sascha_gemini_api_key', e.target.value);
                }}
                className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-[#f59e0b] font-mono"
              />
            </div>

          </section>
        )}

      </main>

      {/* iOS styled floating footer */}
      <footer className="hidden md:block fixed bottom-0 left-64 right-0 p-3 bg-[#030303] border-t border-white/5 text-center z-40">
        <div className="flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest text-rose-500">
          <AlertTriangle size={12} />
          Kill-Switch: Abbruch bei Schmerz &gt; 3/10
        </div>
      </footer>

    </div>
  );
}

// --- Progression Lists (Constant Data) ---
const PLANCHE_PROGRESSIONS = [
  { name: "Tuck Planche", ws: [2, 5], band: "stark", trigger: "Hold >5 Sek sauber" },
  { name: "Advanced Tuck", ws: [3, 6], band: "mittel", trigger: "Hold >6 Sek sauber + tremorfrei" },
  { name: "Straddle Planche", ws: [3, 7], band: "leicht", trigger: "Hold >8 Sek sauber" },
  { name: "Half Lay", ws: [2, 6], band: "sehr leicht", trigger: "Hold >8 Sek sauber" }
];

const FL_PROGRESSIONS = [
  { name: "Tuck FL", ws: [3, 8], band: "stark", trigger: "Hold >8 Sek sauber" },
  { name: "Advanced Tuck FL", ws: [3, 7], band: "mittel", trigger: "Hold >6 Sek sauber" },
  { name: "Half Lever", ws: [2, 6], band: "leicht", trigger: "Hold >6 Sek sauber" },
  { name: "Full FL", ws: [2, 5], band: "sehr leicht", trigger: "Hold >5 Sek sauber" }
];
