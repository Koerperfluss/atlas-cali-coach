import * as React from "react";
import type { ReactNode } from "react";
import type { 
  WorkoutSession, VisionAnalysis, ChatMessage, AthleteProfile, GateCheck 
} from "./AppTypes";
import { defaultTrainingDays, defaultProfile, AVAILABLE_PLANS, EXERCISE_LIBRARY } from "./AppData";
import { AppContext } from "./AppContextObject";

export function AppProvider({ children }: { children: ReactNode }) {
  // Load initial state from LocalStorage
  const load = React.useCallback(<T,>(key: string, fallback: T): T => {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    try { return JSON.parse(stored); } catch { return fallback; }
  }, []);

  const [profile, setProfile] = React.useState<AthleteProfile>(() => {
    const p = load<any>("atlas_profile", defaultProfile);
    // Migration: Remove any mention of Olympia from titles
    if (p && p.title && p.title.toLowerCase().includes("olympia")) {
      p.title = "Street Workout Athlete";
    }
    // Ensure selectedPlanId is valid
    if (!p.selectedPlanId || !AVAILABLE_PLANS.find(ap => ap.id === p.selectedPlanId)) {
      p.selectedPlanId = AVAILABLE_PLANS[0].id;
    }
    return p;
  });

  const [apiKey, setApiKey] = React.useState(() => localStorage.getItem("atlas_api_key") || "AIzaSyDbGh5CKuvHTEw94-2i-SczuzDlji2l7gA");
  const [activeTab, setActiveTab] = React.useState(0);
  const [activeDayIndex, setActiveDayIndex] = React.useState(0);
  
  // Derived state: trainingDays based on selected plan
  const trainingDays = React.useMemo(() => {
    const selectedPlan = AVAILABLE_PLANS.find(p => p.id === profile?.selectedPlanId);
    return selectedPlan ? selectedPlan.days : defaultTrainingDays;
  }, [profile?.selectedPlanId]);

  const setTrainingDays = React.useCallback(() => {
    // No-op for now, as trainingDays is derived from the selected plan.
    console.warn("setTrainingDays is deprecated. Change the selected plan instead.");
  }, []);
  const [sessions, setSessions] = React.useState<WorkoutSession[]>(() => {
    const raw = load("atlas_sessions", []);
    // Migration: rename 'sets' to 'exercises' for backward compatibility
    return raw.map((s: any) => ({
      ...s,
      exercises: s.exercises || s.sets || []
    }));
  });
  const [bodyWeight, setBodyWeight] = React.useState("92");
  const [timerRunning, setTimerRunning] = React.useState(false);
  const [timerSeconds, setTimerSeconds] = React.useState(0);
  const [timerDuration, setTimerDuration] = React.useState(90);
  const [sessionStartTime, setSessionStartTime] = React.useState<number | null>(null);
  const [sessionElapsed, setSessionElapsed] = React.useState(0);
  const [lastAnalysis, setLastAnalysis] = React.useState<VisionAnalysis | null>(null);
  const [chatHistory, setChatHistory] = React.useState<ChatMessage[]>(() => load("atlas_chat", []));
  
  const [agentPhase, setAgentPhase] = React.useState<"assess" | "param" | "plan" | "regulate" | "review">(() => 
    load("atlas_agent_phase", "assess" as const) as any
  );
  const [weekInCycle, setWeekInCycle] = React.useState(() => load("atlas_week", 1));
  const [currentBlock, setCurrentBlock] = React.useState(() => load("atlas_block", profile.periodization));
  const [isOutdoorMode, setIsOutdoorMode] = React.useState(() => load("atlas_is_outdoor", false));

  // Persistence Effects
  React.useEffect(() => localStorage.setItem("atlas_api_key", apiKey), [apiKey]);
  React.useEffect(() => localStorage.setItem("atlas_sessions", JSON.stringify(sessions)), [sessions]);
  React.useEffect(() => localStorage.setItem("atlas_chat", JSON.stringify(chatHistory)), [chatHistory]);
  React.useEffect(() => localStorage.setItem("atlas_profile", JSON.stringify(profile)), [profile]);
  React.useEffect(() => localStorage.setItem("atlas_agent_phase", JSON.stringify(agentPhase)), [agentPhase]);
  React.useEffect(() => localStorage.setItem("atlas_week", JSON.stringify(weekInCycle)), [weekInCycle]);
  React.useEffect(() => localStorage.setItem("atlas_block", JSON.stringify(currentBlock)), [currentBlock]);
  React.useEffect(() => localStorage.setItem("atlas_is_outdoor", JSON.stringify(isOutdoorMode)), [isOutdoorMode]);
  
  // XP & Leveling Logic
  const addXP = React.useCallback((xpGained: number) => {
    setProfile(prev => {
      let newXP = prev.xp + xpGained;
      let newLevel = prev.level;
      let newTitle = prev.title;
      const newAchievements = [...prev.achievements];
      
      // Level Up Logic: Every 500 XP = 1 Level
      const nextLevelThreshold = newLevel * 500;
      if (newXP >= nextLevelThreshold) {
        newLevel += 1;
        // Level-based titles
        if (newLevel >= 20 && !newAchievements.includes("MASTER_OF_GRAVITY")) {
          newTitle = "Master of Gravity";
          newAchievements.push("MASTER_OF_GRAVITY");
        } else if (newLevel >= 15 && !newAchievements.includes("STRADDLE_APPRENTICE")) {
          newTitle = "Straddle Apprentice";
          newAchievements.push("STRADDLE_APPRENTICE");
        }
      }
      
      return { ...prev, xp: newXP, level: newLevel, title: newTitle, achievements: newAchievements };
    });
  }, [setProfile]);

  const addSession = React.useCallback((session: WorkoutSession) => {
    setSessions((prev) => [session, ...prev].slice(0, 20));
    // Reward XP for completing a session
    addXP(150); // Base XP for a workout
  }, [addXP]);

  const advanceWeek = React.useCallback(() => {
    setProfile(prev => {
      const currentWeek = prev.periodization.currentWeek;
      let nextWeek = currentWeek + 1;
      let nextPhase = prev.periodization.currentPhase;
      let isDeload = false;
      let targetRpe = 6;

      if (nextWeek > 4) {
        nextWeek = 1;
        nextPhase = 'ACCUMULATION';
      }

      if (nextWeek === 4) {
        nextPhase = 'DELOAD';
        isDeload = true;
        targetRpe = 5; // Lower intensity for deload
      } else {
        targetRpe = 6 + (nextWeek - 1); // RPE increases each week (6, 7, 8)
      }

      const updatedProfile = {
        ...prev,
        periodization: {
          ...prev.periodization,
          currentWeek: nextWeek,
          currentPhase: nextPhase as any,
          targetRpeBase: targetRpe,
          isDeload
        }
      };
      return updatedProfile;
    });
  }, [setProfile]);

  const addChatMessage = React.useCallback((msg: ChatMessage) => {
    setChatHistory((prev) => [...prev, msg]);
  }, []);

  const clearChat = React.useCallback(() => {
    setChatHistory([]);
  }, []);

  const [currentGateCheck, setCurrentGateCheck] = React.useState<GateCheck>({ 
    fit: false, ql_free: false, tape_ok: false, sleep_quality: 'GOOD', cns_ready: true 
  });

  const updateGateCheck = React.useCallback((gc: Partial<GateCheck>) => {
    setCurrentGateCheck((prev: GateCheck) => ({ ...prev, ...gc }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        apiKey, setApiKey,
        activeTab, setActiveTab,
        trainingDays, setTrainingDays,
        activeDayIndex, setActiveDayIndex,
        sessions, addSession,
        bodyWeight, setBodyWeight,
        timerRunning, setTimerRunning,
        timerSeconds, setTimerSeconds,
        timerDuration, setTimerDuration,
        sessionStartTime, setSessionStartTime,
        sessionElapsed, setSessionElapsed,
        lastAnalysis, setLastAnalysis,
        chatHistory, addChatMessage, clearChat,
        profile, setProfile, addXP,
        agentPhase, setAgentPhase,
        weekInCycle, setWeekInCycle,
        currentBlock, setCurrentBlock,
        advanceWeek, // New helper
        updateGateCheck, // New helper
        currentGateCheck, // New helper
        isOutdoorMode,
        setIsOutdoorMode,
        availablePlans: AVAILABLE_PLANS,
        exerciseLibrary: EXERCISE_LIBRARY,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
