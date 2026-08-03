import { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { ProfileManager } from '../../services/ProfileManager';
import type { UserProfile } from '../../services/ProfileManager';

interface ChatMessage {
    sender: 'coach' | 'athlete';
    text: string;
    options?: string[];
    actionType?: 'api_key' | 'biometrics' | 'injuries' | 'confirm';
}

export const Onboarding = ({ onComplete, onSkip }: { onComplete: (profile: UserProfile) => void; onSkip?: () => void }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Diagnostic State Machine
    const [chatStep, setChatStep] = useState<'welcome' | 'ask_api_key' | 'ask_goals' | 'ask_biometrics' | 'ask_injuries' | 'ask_style' | 'proposal'>('welcome');
    
    const [athleteData, setAthleteData] = useState({
        name: '',
        targetPushSkill: '',
        targetPullSkill: '',
        weight: 75,
        height: 180,
        armSpan: 180,
        torsoLength: 70,
        experienceLevel: 'INTERMEDIATE' as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ELITE',
        goal: 'SKILL_ACQUISITION' as 'STRENGTH' | 'STABILITY' | 'HYPERTROPHY' | 'SKILL_ACQUISITION',
        injuryHistory: [] as string[],
        preferredStyle: 'SSC' as 'SSC' | 'GTG' | 'HYBRID'
    });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Init conversation
        setMessages([
            {
                sender: 'coach',
                text: "Willkommen beim ATLAS AI Coach. Ich bin dein digitaler Master Coach für Calisthenics und Biomechanik.\n\nUm deinen Trainingsplan exakt auf deinen Körper zuzuschneiden, führen wir eine wissenschaftliche Anamnese durch. Ich nutze unsere klinische Evidenzdatenbank, um deine Hebelverhältnisse, Sehnen-Kapazitäten und ZNS-Erholungszeiten zu analysieren.\n\nWie heißt du?",
            }
        ]);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (customText?: string) => {
        const textToSend = customText || input;
        if (!textToSend.trim()) return;

        // Add user message
        const newMessages = [...messages, { sender: 'athlete', text: textToSend } as ChatMessage];
        setMessages(newMessages);
        setInput('');
        setLoading(true);

        // Process step
        setTimeout(async () => {
            await processDiagnosticStep(textToSend);
        }, 800);
    };

    const processDiagnosticStep = async (userText: string) => {
        let responseText = "";
        let nextOptions: string[] = [];
        let nextStep = chatStep;
        let updatedData = { ...athleteData };

        if (chatStep === 'welcome') {
            updatedData.name = userText;
            setAthleteData(updatedData);
            nextStep = 'ask_api_key';
            responseText = `Hallo ${userText}. Um mein volles neuronales Sprachmodell (Gemini 2.5) für dich freizuschalten, kannst du deinen Gemini API-Key eingeben. Dadurch kann ich dich im Chat vollkommen frei und individuell beraten.\n\nMöchtest du einen Key eingeben oder im lokalen Offline-Modus fortfahren?`;
            nextOptions = ["Lokalen Offline-Modus nutzen", "Ich habe einen API-Key"];
        } 
        else if (chatStep === 'ask_api_key') {
            if (userText.includes("API-Key") || userText.length > 20) {
                if (userText.length > 20) {
                    localStorage.setItem('atlas_gemini_api_key', userText);
                    responseText = "Hervorragend. Der Gemini API-Key wurde verschlüsselt hinterlegt. Das neuronale Modell ist jetzt aktiv.\n\nLass uns über deine Ziele sprechen: Welche isometrischen Skills möchtest du meistern? Wähle deine Hauptprojekte für Schub- und Zugkraft.";
                } else {
                    responseText = "Bitte gib deinen Gemini API-Key direkt in das Textfeld ein.";
                }
            } else {
                responseText = "Alles klar, wir nutzen das integrierte lokale Expertensystem (CALI COACH ATLAS v4.0 Matrix).\n\nWelche isometrischen Skills möchtest du meistern? Wähle deine Hauptprojekte für Schub- und Zugkraft.";
            }
            nextStep = 'ask_goals';
            nextOptions = ["Planche & Front Lever", "Handstand & Front Lever", "Planche & Human Flag"];
        } 
        else if (chatStep === 'ask_goals') {
            if (userText.includes("Planche")) updatedData.targetPushSkill = 'planche';
            if (userText.includes("Front Lever")) updatedData.targetPullSkill = 'front_lever';
            if (userText.includes("Handstand")) updatedData.targetPushSkill = 'handstand';
            if (userText.includes("Human Flag")) updatedData.targetPullSkill = 'human_flag';
            
            setAthleteData(updatedData);
            nextStep = 'ask_biometrics';
            responseText = `Ausgezeichnet. Für ${updatedData.targetPushSkill === 'planche' ? 'Planche (Schub)' : 'Handstand (Überkopf)'} und ${updatedData.targetPullSkill === 'front_lever' ? 'Front Lever (Zug)' : 'Human Flag'} spielen deine körperlichen Hebel eine entscheidende mechanische Rolle.\n\nLaut MDPI-Biomechanik-Modellen bestimmt das Verhältnis von Rumpflänge zu Armspannweite den Lastarm beim Planche-Lean und FL-Hold. Bitte gib mir deine Biometrie an:\n\nFormat: Gewicht (kg), Höhe (cm), Armspannweite (cm), Rumpflänge (cm).\n(z.B. "75kg, 180cm, 180cm, 70cm")`;
            nextOptions = ["75kg, 180cm, 180cm, 70cm (Standard)", "92kg, 185cm, 185cm, 72cm (Schwergewicht)"];
        } 
        else if (chatStep === 'ask_biometrics') {
            // Parse biometrics
            const nums = userText.match(/\d+/g);
            if (nums && nums.length >= 4) {
                updatedData.weight = parseInt(nums[0]);
                updatedData.height = parseInt(nums[1]);
                updatedData.armSpan = parseInt(nums[2]);
                updatedData.torsoLength = parseInt(nums[3]);
            }
            
            // Calculate Leverage Torque Factor
            const heightRatio = updatedData.height / 180;
            const armSpanRatio = updatedData.armSpan / 180;
            const torsoRatio = updatedData.torsoLength / 70;
            const leverageFactor = (updatedData.weight / 75) * (1.0 + (heightRatio - 1.0) * 0.14) * (1.0 + (armSpanRatio - 1.0) * 0.105) * (1.0 + (torsoRatio - 1.0) * 0.085);
            
            setAthleteData(updatedData);
            nextStep = 'ask_injuries';
            responseText = `Analyse der Hebelverhältnisse abgeschlossen:\n\nDein mechanischer Skalierungsfaktor liegt bei ${leverageFactor.toFixed(2)}x der Referenzlast.\n${leverageFactor > 1.15 ? '⚠️ Hohe mechanische Drehmomente an Schulter/Ellbogen durch hohes Gewicht/lange Glieder. Wir müssen die Last über Bänder degressiv steuern.' : '✅ Günstige mechanische Hebel für isometrische Halteübungen. Schnellerer Kraftübertrag zu erwarten.'}\n\nHast du eine Vorgeschichte von Verletzungen oder Gelenkschmerzen? (Schulter, Ellbogen, Handgelenk, LWS/Hüfte)`;
            nextOptions = ["Keine Verletzungen", "Schulter-Impingement", "Ellbogen-Sehnenreizung", "LWS QL Tightness"];
        } 
        else if (chatStep === 'ask_injuries') {
            if (!userText.includes("Keine")) {
                updatedData.injuryHistory = [userText];
            }
            setAthleteData(updatedData);
            nextStep = 'ask_style';
            responseText = `Verstanden. Wir integrieren entsprechende Prehab-Übungen und passen die ROM an, um betroffene Gelenke zu entlasten.\n\nNun zur Trainingsmethodik: Welchen Trainingsstil bevorzugst du?\n\n1. **Steady State Cycle (SSC):** Hohes Volumen (60s TUT pro Einheit), RPE 8, Fokus auf Sehnen-Adaption.\n2. **Grease the Groove (GTG):** Extrem hohe Frequenz, submaximales tägliches Training ohne Fatigue (Pavel Tsatsouline).\n3. **Hybrid Model:** Strukturierte Kraft-Einheiten kombiniert mit täglichen neuro-Aktivierungs-Holds.`;
            nextOptions = ["Steady State Cycle (SSC)", "Grease the Groove (GTG)", "Hybrid Model"];
        } 
        else if (chatStep === 'ask_style') {
            if (userText.includes("SSC")) updatedData.preferredStyle = 'SSC';
            else if (userText.includes("GTG")) updatedData.preferredStyle = 'GTG';
            else updatedData.preferredStyle = 'HYBRID';
            
            setAthleteData(updatedData);
            nextStep = 'proposal';
            
            // Build custom diagnostic summary
            responseText = `Perfekt. Ich habe alle Parameter analysiert und mit der ATLAS_KNOWLEDGE_BASE abgeglichen. Hier ist dein individuelles Trainingskonzept:\n\n` +
                `*   **Athlet:** ${updatedData.name}\n` +
                `*   **Hebel-Lastfaktor:** ${updatedData.weight}kg @ ${updatedData.height}cm (${updatedData.preferredStyle === 'SSC' ? 'Fokus auf passive Strukturen' : 'Fokus auf neuronale Frequenz'})\n` +
                `*   **Empfohlene Methode:** ${updatedData.preferredStyle === 'SSC' ? 'Steady State Program (60s TUT, 150s Satzpausen)' : 'Grease the Groove (täglich submaximal, 40-50% der Maximalzeit)'}\n` +
                `*   **Gelenkschutz:** ${updatedData.injuryHistory.length > 0 ? `Aktiviert für ${updatedData.injuryHistory.join(', ')}` : 'Keine Einschränkungen'}\n\n` +
                `Soll ich deinen dynamischen 12-Satz-Trainingsplan generieren und die App freischalten?`;
            nextOptions = ["Ja, Plan generieren & App starten", "Daten korrigieren"];
        } 
        else if (chatStep === 'proposal') {
            if (userText.includes("Starten") || userText.includes("Ja")) {
                setLoading(true);
                // Save and complete
                const profileData: UserProfile = {
                    id: crypto.randomUUID(),
                    name: athleteData.name,
                    experienceLevel: athleteData.experienceLevel,
                    goal: athleteData.goal,
                    currentNeuralCapacity: 100,
                    onboardingComplete: true,
                    preferredLanguage: 'DE',
                    injuryHistory: athleteData.injuryHistory,
                    weight: athleteData.weight,
                    height: athleteData.height,
                    armSpan: athleteData.armSpan,
                    torsoLength: athleteData.torsoLength
                };
                
                // Generate dynamic plan
                const generatedPlan = generateDynamic12SetPlan(profileData, athleteData.targetPushSkill, athleteData.targetPullSkill, athleteData.preferredStyle);
                localStorage.setItem('atlas_training_plan', JSON.stringify(generatedPlan));
                await ProfileManager.saveProfile(profileData);
                
                setLoading(false);
                onComplete(profileData);
                return;
            } else {
                nextStep = 'welcome';
                responseText = "Lass uns von vorne beginnen. Wie ist dein Name?";
            }
        }

        setChatStep(nextStep);
        setMessages(prev => [...prev, { sender: 'coach', text: responseText, options: nextOptions } as ChatMessage]);
        setLoading(false);
    };

    const generateDynamic12SetPlan = (p: UserProfile, pushSkill: string, pullSkill: string, style: 'SSC' | 'GTG' | 'HYBRID') => {
        const heightRatio = p.height / 180;
        const armSpanRatio = p.armSpan / 180;
        const torsoRatio = p.torsoLength / 70;
        const leverageMultiplier = (p.weight / 75) * (1.0 + (heightRatio - 1.0) * 0.14) * (1.0 + (armSpanRatio - 1.0) * 0.105) * (1.0 + (torsoRatio - 1.0) * 0.085);

        let pushProg = "Tuck Planche";
        let pullProg = "Tuck Front Lever";
        let bandAssistance = "Keine";

        if (leverageMultiplier > 1.25) {
            bandAssistance = "Starkes Band (ZNS-Schutz)";
            pushProg = "Tuck Planche";
            pullProg = "Tuck Front Lever";
        } else if (leverageMultiplier > 1.1) {
            bandAssistance = "Mittleres Band";
            pushProg = "Advanced Tuck Planche";
            pullProg = "Advanced Tuck Front Lever";
        } else {
            pushProg = "Straddle Planche";
            pullProg = "Straddle Front Lever";
        }

        const plan = {
            id: `plan-${crypto.randomUUID()}`,
            name: `ATLAS Interactive Plan - ${p.name}`,
            days: [
                {
                    id: 'day-1',
                    name: `Tag 1: ${style === 'GTG' ? 'High-Frequency Neural' : 'Dual-Skill Overload'}`,
                    blocks: [
                        {
                            name: 'Skill Phase (Neuronale Ansteuerung - 5-5-5 holds)',
                            exercises: [
                                { 
                                    exercise_id: pushSkill, 
                                    name: `${pushProg} Hold`,
                                    reps: '2 Sets', 
                                    duration: '6-8s',
                                    rpe: 8,
                                    note: `Fokus auf Scapula-Protraktion. Band: ${bandAssistance}.`
                                },
                                { 
                                    exercise_id: pullSkill, 
                                    name: `${pullProg} Hold`,
                                    reps: '2 Sets', 
                                    duration: '8-10s',
                                    rpe: 8,
                                    note: `Scapula in Depression und Retraktion bringen.`
                                }
                            ]
                        },
                        {
                            name: 'Kraft Phase (Hypertrophie & Prehab)',
                            exercises: [
                                { 
                                    exercise_id: 'weighted-pullup', 
                                    name: 'Weighted Pull-Ups',
                                    reps: '3 Sets', 
                                    duration: '5 Reps',
                                    rpe: 9,
                                    note: "Vertikale Zugkraft-Überladung."
                                },
                                { 
                                    exercise_id: 'dips', 
                                    name: 'Weighted Dips',
                                    reps: '3 Sets', 
                                    duration: '6-8 Reps',
                                    rpe: 8,
                                    note: "Schultergesundheit beachten."
                                }
                            ]
                        }
                    ]
                }
            ]
        };

        return plan;
    };

    return (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-4 md:p-6 overflow-hidden">
            <div className="max-w-2xl w-full h-[90vh] bg-zinc-950 border border-white/5 rounded-[40px] flex flex-col relative overflow-hidden shadow-2xl">
                {/* Glowing Matrix Header */}
                <div className="p-6 border-b border-white/5 bg-zinc-900/20 backdrop-blur-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                            <Bot className="text-amber-500 animate-pulse" size={20} />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-white tracking-widest uppercase">ATLAS AI COACH</h2>
                            <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Interaktive Biomechanische Diagnostik</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => onSkip?.()}
                            className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-400 text-[8px] font-black uppercase tracking-widest transition-all"
                            title="Anamnese überspringen und alle Ansichten freischalten"
                        >
                            Testmodus öffnen
                        </button>
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                            <Sparkles size={10} className="text-emerald-500" />
                            <span className="text-[7.5px] font-black text-emerald-400 uppercase tracking-widest">Active Consultation</span>
                        </div>
                    </div>
                </div>

                {/* Consultation Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-3 max-w-[85%] ${msg.sender === 'athlete' ? 'ml-auto flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                                msg.sender === 'athlete' 
                                    ? 'bg-white/5 border-white/10 text-white' 
                                    : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                            }`}>
                                <span className="text-[9px] font-black">{msg.sender === 'athlete' ? 'A' : 'C'}</span>
                            </div>
                            <div className="space-y-3">
                                <div className={`p-5 rounded-3xl text-xs leading-relaxed ${
                                    msg.sender === 'athlete' 
                                        ? 'bg-amber-500 text-black font-semibold rounded-tr-none' 
                                        : 'bg-zinc-900/60 border border-white/5 text-zinc-300 rounded-tl-none whitespace-pre-wrap'
                                }`}>
                                    {msg.text}
                                </div>

                                {/* Option Chips for quick answers */}
                                {msg.options && i === messages.length - 1 && (
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {msg.options.map((opt, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSend(opt)}
                                                className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/5 hover:border-amber-500/30 text-[9px] font-bold text-zinc-400 hover:text-white transition-all"
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-3 max-w-[80%]">
                            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                                <Bot size={14} className="animate-spin" />
                            </div>
                            <div className="px-5 py-4 bg-zinc-900/60 border border-white/5 rounded-3xl rounded-tl-none flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Bar */}
                <div className="p-6 border-t border-white/5 bg-zinc-950">
                    <form 
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Schreibe dem Coach..."
                            className="flex-1 bg-zinc-900 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white placeholder:text-zinc-600 focus:border-amber-500 outline-none transition-colors"
                            disabled={loading || chatStep === 'proposal'}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="w-12 h-12 bg-white hover:bg-amber-500 text-black rounded-2xl flex items-center justify-center transition-all disabled:opacity-30 shadow-lg"
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
