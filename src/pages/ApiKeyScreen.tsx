import { useState } from "react";
import { useAppState } from "../context/useAppState";

export function ApiKeyScreen() {
  const { setApiKey } = useAppState();
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    if (!key.trim()) {
      setError("Bitte API-Key eingeben");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key.trim()}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Antworte nur: OK" }] }],
          }),
        }
      );
      if (!res.ok) {
        const d = await res.json();
        setError(d.error?.message || "Ungültiger API-Key");
        setLoading(false);
        return;
      }
      setApiKey(key.trim());
    } catch {
      setError("Verbindung fehlgeschlagen. Prüfe deinen API-Key.");
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 bg-background"
    >
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-orange-400/5 border border-primary/20 mb-2">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M20 4L4 12v16l16 8 16-8V12L20 4z" stroke="#FF7300" strokeWidth="2" fill="none"/>
              <path d="M20 4v32M4 12l16 8 16-8" stroke="#FF7300" strokeWidth="1.5" opacity="0.5"/>
              <circle cx="20" cy="20" r="4" fill="#FF7300" opacity="0.8"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">ATLAS</h1>
          <p className="text-sm text-primary font-medium tracking-wide uppercase">
            Calisthenics Coach
          </p>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Kinetic Chain Analysis · Training Tracker · 24/7 KI-Coaching
          </p>
        </div>

        <div className="space-y-3">
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleConnect()}
            placeholder="Gemini API-Key eingeben"
            className="w-full px-4 py-3.5 rounded-xl text-sm text-white placeholder-neutral-500 border border-neutral-800 focus:border-primary/50 focus:outline-none transition-colors bg-surface"
          />
          {error && <p className="text-xs text-red-400 px-1">{error}</p>}
          <button
            onClick={handleConnect}
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-semibold text-sm text-black bg-primary hover:bg-orange-400 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Verbinde..." : "Verbinden"}
          </button>
        </div>

        <p className="text-center text-xs text-neutral-600">
          Keinen Key?{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"
            className="text-primary/80 hover:text-orange-400 underline underline-offset-2">
            API-Key erstellen →
          </a>
        </p>
      </div>
    </div>
  );
}
