import type { ChatMessage, AthleteProfile, GateCheck } from '../context/AppTypes';

export interface AtlasResponse {
  text: string;
  chips?: string[];
  videoUrl?: string;
}

export class AtlasService {
  /**
   * Sendet eine direkte Anfrage an den Atlas-Coach via Gemini API.
   * @param apiKey Google Gemini API Key
   * @param history Chat-Historie aus dem AppState
   * @param profile Aktuelles Athleten-Profil
   * @param gateCheck Aktueller Gate-Status (CNS, PPT, QL etc.)
   * @param userQuery Die aktuelle Benutzeranfrage
   */
  public static async getAtlasResponse(
    apiKey: string,
    history: ChatMessage[],
    profile: AthleteProfile,
    gateCheck: GateCheck,
    sessions: any[],
    userQuery: string,
    systemPrompt: string
  ): Promise<AtlasResponse> {
    if (!apiKey) {
      throw new Error("Kein API-Key. Bitte in den Einstellungen konfigurieren.");
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`;

    // Kontext-Injection: Prompt mit Profildaten füllen
    const filledPrompt = systemPrompt
      .replace(/{{weight}}/g, profile.bodyweight_kg.toString())
      .replace(/{{level}}/g, profile.level.toString())
      .replace(/{{title}}/g, profile.title || "Athlete")
      .replace(/{{focusSkills}}/g, profile.skill_status?.map(s => s.skill_name).join(', ') || "Calisthenics")
      .replace(/{{phase}}/g, profile.periodization?.currentPhase || "Accumulation")
      .replace(/{{week}}/g, (profile.periodization?.currentWeek || 1).toString())
      .replace(/{{ql}}/g, (profile.health?.ql_pain || 0).toString())
      .replace(/{{psoas}}/g, profile.health?.psoas_status || "Stable")
      .replace(/{{cns}}/g, gateCheck.cns_ready ? "READY" : "FATIGUED")
      .replace(/{{sleep}}/g, (gateCheck.sleep_hours || 8).toString())
      .replace(/{{sessions}}/g, JSON.stringify(sessions.slice(-3)));

    // Nachrichten für Gemini formatieren
    const contents = [
      { role: 'user', parts: [{ text: `SYSTEM_INSTRUCTION: ${filledPrompt}` }] },
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      })),
      { role: 'user', parts: [{ text: userQuery }] }
    ];

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(`Gemini API Error: ${err.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Ich konnte keine Antwort generieren.";
      
      // Extraction Logic for Interactive Elements
      let chips: string[] | undefined;
      let videoUrl: string | undefined;
      let cleanText = rawText;

      // Extract Chips from "CHIPS: [...]" format
      const chipMatch = rawText.match(/CHIPS:\s*(\[.*?\])/s);
      if (chipMatch) {
         try {
            chips = JSON.parse(chipMatch[1]);
            cleanText = cleanText.replace(chipMatch[0], "").trim();
         } catch (e) {
            console.warn("Failed to parse chips:", e);
         }
      }

      // Extract Video URL from markdown or explicit mention
      const videoMatch = rawText.match(/VIDEO:\s*(https?:\/\/\S+)/);
      if (videoMatch) {
         videoUrl = videoMatch[1];
         cleanText = cleanText.replace(videoMatch[0], "").trim();
      }

      return {
         text: cleanText,
         chips,
         videoUrl
      };
    } catch (error) {
      console.error("Atlas Request failed:", error);
      throw error;
    }
  }
}
