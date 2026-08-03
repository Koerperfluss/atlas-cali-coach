import React from 'react';
import { Book, FileText, Shield, Zap, BrainCircuit, Activity } from 'lucide-react';

export const LibraryView: React.FC = () => {
    const documents = [
        {
            title: "Triple-Track Protokoll v9.1",
            desc: "Hybrid-Methode für schwere Athleten (>90kg). Skill-Progression, Kraft-Mainframes und Bio-Recovery.",
            icon: Shield,
            category: "Methodik"
        },
        {
            title: "Neuroplastizität & Skill-Entries",
            desc: "Warum Skill-Training (Planche/FL) immer an den Anfang des CNS-Zyklus gehört. Neuro-Bahnung vs. Ermüdung.",
            icon: BrainCircuit,
            category: "Wissenschaft"
        },
        {
            title: "Die 2-Set-Methode (High Intensity)",
            desc: "Maximale Hypertrophie-Reize bei minimalem Gelenkstress. Ideal für Hebel-dominante Übungen.",
            icon: Zap,
            category: "Kraft"
        },
        {
            title: "Psoas-Reziprokhemmung",
            desc: "Anleitung zur Neutralisierung des Hüftbeugers durch Gluteus-Aktivierung zur Schmerzlinderung im unteren Rücken.",
            icon: Activity,
            category: "Recovery"
        },
        {
            title: "5/5/5 Negative Protokoll",
            desc: "Exzentrischer Kraftaufbau für Front Lever. 5s Down / 5s Hold / 5s Up (modifiziert für Lastschutz).",
            icon: FileText,
            category: "Skills"
        }
    ];

    const attachments = [
        {
            title: "COACH ATLAS",
            filename: "COACH ATLAS.md",
            desc: "Core architectural philosophy and system rules."
        },
        {
            title: "IST STAND",
            filename: "IST STAND.md",
            desc: "Current project status and development roadmap."
        },
        {
            title: "Atlas_Report_GESAMT_147seiten",
            filename: "Atlas_Report_GESAMT_147seiten.pdf",
            desc: "Comprehensive master report and technical documentation."
        },
        {
            title: "ATLAS Cali Coach V2 – Alle Diagramme",
            filename: "ATLAS Cali Coach V2 – Alle Diagramme.pdf",
            desc: "Visual flowcharts and system architecture diagrams."
        },
        {
            title: "Detaillierte Projektübersicht Atlas AI Coaching App",
            filename: "Detaillierte Projektübersicht Atlas AI Coaching App.md",
            desc: "Detailed project overview and feature breakdown."
        }
    ];

    return (
        <div className="space-y-8 pb-10">
            <header>
                <h2 className="text-3xl font-bold text-white italic tracking-tight uppercase">Knowledge Base</h2>
                <p className="text-gray-500 text-sm mt-1 uppercase font-black tracking-widest italic">Cali Coach Atlas Evidence-Based Research</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {documents.map((doc, i) => (
                    <div key={i} className="card p-6 bg-surface border border-white/5 hover:border-primary/30 transition-all group">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                <doc.icon className="text-primary" size={24} />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest">{doc.category}</span>
                                <h3 className="font-bold text-white text-lg leading-tight">{doc.title}</h3>
                                <p className="text-sm text-gray-400 leading-relaxed">{doc.desc}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <header className="pt-8 border-t border-white/5">
                <h2 className="text-3xl font-bold text-white italic tracking-tight uppercase">Attachments & Research Notes</h2>
                <p className="text-gray-500 text-sm mt-1 uppercase font-black tracking-widest italic">Reference Documentation</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {attachments.map((file, i) => (
                    <a 
                        key={i} 
                        href={`/attachments/${encodeURIComponent(file.filename)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card p-6 bg-surface border border-white/5 hover:border-primary/30 transition-all group block"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                <FileText className="text-primary" size={24} />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Document</span>
                                <h3 className="font-bold text-white text-lg leading-tight">{file.title}</h3>
                                <p className="text-sm text-gray-400 leading-relaxed">{file.desc}</p>
                            </div>
                        </div>
                    </a>
                ))}
            </div>
            
            <div className="p-6 rounded-[32px] bg-accent/5 border border-accent/20">
                <div className="flex items-center gap-2 mb-4">
                    <Book className="text-accent" size={18} />
                    <h3 className="font-black text-accent uppercase tracking-tighter text-sm">Status Update: Studien-Sync</h3>
                </div>
                <p className="text-xs text-neutral-400 font-medium">Die Bibliothek wird kontinuierlich mit biomechanischen Daten aus deinem ATLAS Vision Feed gespeist. Alle Empfehlungen basieren auf der 92kg Baseline-Physik.</p>
            </div>
        </div>
    );
};
