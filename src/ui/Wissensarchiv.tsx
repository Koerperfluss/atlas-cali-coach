
import React, { useState, useMemo, useEffect } from 'react';
import { BookOpen, Search, Brain, Activity, Shield, Zap, ChevronRight, FileText, X, History, TrendingUp, BarChart3, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import knowledgeData from '../data/knowledge.json';
import { LogbookService } from '../services/LogbookService';

// ─── Types ────────────────────────────────────────────────────────────────────
interface KnowledgeEntry {
    id: string;
    title: string;
    category: string;
    content: string;
    rules?: string[];
    path?: string;
}

type SubTab = 'studien' | 'historie';

const CATEGORY_COLORS: Record<string, string> = {
    ATLAS_KNOWLEDGE_BASE: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
    biomechanics: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
    SSC_Isometrie: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
    ZNS_Neuronale_Adaptation: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    Physiologie_Core: 'text-pink-400 border-pink-400/30 bg-pink-400/10',
    Methoden: 'text-orange-400 border-orange-400/30 bg-orange-400/10',
};

const CATEGORY_ICONS: Record<string, React.ComponentType<any>> = {
    ATLAS_KNOWLEDGE_BASE: Brain,
    biomechanics: Activity,
    SSC_Isometrie: Zap,
    ZNS_Neuronale_Adaptation: Shield,
    Physiologie_Core: FileText,
    Methoden: BookOpen,
};

const CATEGORY_LABELS: Record<string, string> = {
    ATLAS_KNOWLEDGE_BASE: 'Gesamtanalyse',
    biomechanics: 'Biomechanik',
    SSC_Isometrie: 'SSC & Isometrie',
    ZNS_Neuronale_Adaptation: 'ZNS & Neural',
    Physiologie_Core: 'Physiologie',
    Methoden: 'Methoden',
};

// ─── Simple Markdown renderer ─────────────────────────────────────────────────
const renderMarkdown = (md: string): string => {
    return md
        .replace(/^#{3}\s(.+)$/gm, '<h3 class="text-base font-black text-white uppercase tracking-tight mt-5 mb-2 text-amber-400">$1</h3>')
        .replace(/^#{2}\s(.+)$/gm, '<h2 class="text-lg font-black text-white uppercase tracking-tight mt-6 mb-3 border-b border-white/10 pb-2">$1</h2>')
        .replace(/^#{1}\s(.+)$/gm, '<h1 class="text-xl font-black text-white uppercase tracking-tighter mt-4 mb-4">$1</h1>')
        .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
        .replace(/\*(.+?)\*/g, '<em class="text-neutral-300 italic">$1</em>')
        .replace(/`(.+?)`/g, '<code class="bg-white/10 text-amber-400 px-1.5 py-0.5 rounded text-[11px] font-mono">$1</code>')
        .replace(/^\|\s(.+)\s\|$/gm, (line) => {
            const cells = line.split('|').filter(c => c.trim() && !c.trim().match(/^-+$/));
            if (!cells.length) return '';
            return `<tr class="border-b border-white/5">${cells.map((c, i) => i === 0
                ? `<td class="py-2 pr-4 text-[11px] text-neutral-400 font-bold uppercase">${c.trim()}</td>`
                : `<td class="py-2 pr-4 text-[11px] text-white">${c.trim()}</td>`
            ).join('')}</tr>`;
        })
        .replace(/(<tr.*<\/tr>)+/gs, (rows) => `<table class="w-full my-4 border-collapse">${rows}</table>`)
        .replace(/^-\s(.+)$/gm, '<li class="text-[12px] text-neutral-300 ml-4 mb-1 list-disc">$1</li>')
        .replace(/(<li.*<\/li>)+/gs, (items) => `<ul class="my-3">${items}</ul>`)
        .replace(/\n{2,}/g, '</p><p class="text-[12px] text-neutral-400 leading-relaxed mb-3">')
        .replace(/^(.+)$/gm, (line) => line.startsWith('<') ? line : `<p class="text-[12px] text-neutral-400 leading-relaxed mb-3">${line}</p>`);
};

// ─── Reader Panel ─────────────────────────────────────────────────────────────
const ReaderPanel: React.FC<{ entry: KnowledgeEntry; onClose: () => void }> = ({ entry, onClose }) => {
    const colorClass = CATEGORY_COLORS[entry.category] || 'text-amber-400 border-amber-400/30 bg-amber-400/10';
    const label = CATEGORY_LABELS[entry.category] || entry.category;

    return (
        <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-start justify-end"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(16px)' }}
        >
            <div
                className="w-full max-w-2xl h-full bg-[#080808] border-l border-white/10 overflow-y-auto"
                style={{ boxShadow: '-20px 0 60px rgba(0,0,0,0.8)' }}
            >
                {/* Reader Header */}
                <div className="sticky top-0 z-10 bg-[#080808]/95 border-b border-white/5 px-8 py-5 backdrop-blur-xl flex items-start justify-between gap-4">
                    <div className="space-y-2">
                        <span className={`text-[9px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full border ${colorClass}`}>
                            {label}
                        </span>
                        <h2 className="text-lg font-black text-white italic uppercase tracking-tight leading-tight">{entry.title}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="shrink-0 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-white/20 transition-all mt-1"
                        title="Schließen"
                    >
                        <X size={16} className="text-neutral-400" />
                    </button>
                </div>

                {/* Reader Content */}
                <div
                    className="px-8 py-6 prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.content) }}
                />
            </div>
        </motion.div>
    );
};

// ─── Knowledge Card ───────────────────────────────────────────────────────────
const KnowledgeCard: React.FC<{ entry: KnowledgeEntry; onClick: () => void }> = ({ entry, onClick }) => {
    const colorClass = CATEGORY_COLORS[entry.category] || 'text-amber-400 border-amber-400/30 bg-amber-400/10';
    const label = CATEGORY_LABELS[entry.category] || entry.category;
    const Icon = CATEGORY_ICONS[entry.category] || FileText;
    const snippet = entry.content.replace(/[#*`|\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

    return (
        <motion.button
            whileHover={{ scale: 1.01, translateY: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={onClick}
            className="w-full text-left group p-6 bg-zinc-950/80 border border-white/5 rounded-[24px] hover:border-primary/30 transition-all duration-300 relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-5 opacity-5 group-hover:opacity-10 transition-opacity">
                <Icon size={48} />
            </div>
            <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${colorClass}`}>
                    <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border ${colorClass}`}>
                            {label}
                        </span>
                    </div>
                    <h3 className="text-sm font-black text-white italic uppercase tracking-tight leading-tight group-hover:text-primary transition-colors">
                        {entry.title}
                    </h3>
                    <p className="text-[11px] text-neutral-500 leading-relaxed line-clamp-2">{snippet}…</p>
                </div>
                <ChevronRight size={16} className="text-neutral-700 group-hover:text-primary transition-colors shrink-0 mt-2" />
            </div>
        </motion.button>
    );
};

// ─── Studien Panel ────────────────────────────────────────────────────────────
const StudienPanel: React.FC = () => {
    const entries: KnowledgeEntry[] = knowledgeData as KnowledgeEntry[];
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [selectedEntry, setSelectedEntry] = useState<KnowledgeEntry | null>(null);

    const categories = useMemo(() => {
        const cats = new Set(entries.map(e => e.category));
        return Array.from(cats);
    }, [entries]);

    const filtered = useMemo(() => {
        return entries.filter(e => {
            const matchesSearch = !search || 
                e.title.toLowerCase().includes(search.toLowerCase()) ||
                e.content.toLowerCase().includes(search.toLowerCase());
            const matchesCat = !activeCategory || e.category === activeCategory;
            return matchesSearch && matchesCat;
        });
    }, [entries, search, activeCategory]);

    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="relative">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600" />
                <input
                    type="text"
                    placeholder="Studien, Methoden, Protokolle durchsuchen…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-950 border border-white/5 text-sm text-white placeholder:text-neutral-700 focus:outline-none focus:border-primary/40 transition-all font-medium"
                />
                {search && (
                    <button
                        onClick={() => setSearch('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2"
                    >
                        <X size={14} className="text-neutral-600 hover:text-white transition-colors" />
                    </button>
                )}
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setActiveCategory(null)}
                    className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full border transition-all ${
                        !activeCategory
                            ? 'bg-primary text-black border-primary'
                            : 'text-neutral-500 border-white/10 hover:border-white/20 hover:text-neutral-300'
                    }`}
                >
                    Alle
                </button>
                {categories.map(cat => {
                    const colorClass = CATEGORY_COLORS[cat] || 'text-amber-400';
                    const label = CATEGORY_LABELS[cat] || cat;
                    const isActive = activeCategory === cat;
                    return (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(isActive ? null : cat)}
                            className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full border transition-all ${
                                isActive
                                    ? `${colorClass} font-black`
                                    : 'text-neutral-500 border-white/10 hover:border-white/20 hover:text-neutral-300'
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>

            {/* Results Count */}
            <div className="text-[10px] text-neutral-600 font-black uppercase tracking-widest">
                {filtered.length} Dokument{filtered.length !== 1 ? 'e' : ''} gefunden
            </div>

            {/* Cards */}
            <div className="space-y-3">
                {filtered.length === 0 ? (
                    <div className="text-center py-16 text-neutral-700">
                        <BookOpen size={32} className="mx-auto mb-4 opacity-40" />
                        <p className="text-sm font-medium italic">Keine Einträge gefunden für „{search}"</p>
                    </div>
                ) : (
                    filtered.map(entry => (
                        <KnowledgeCard
                            key={entry.id}
                            entry={entry}
                            onClick={() => setSelectedEntry(entry)}
                        />
                    ))
                )}
            </div>

            {/* Reader Overlay */}
            <AnimatePresence>
                {selectedEntry && (
                    <ReaderPanel entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

// ─── Historie Panel ───────────────────────────────────────────────────────────
const HistoriePanel: React.FC = () => {
    const [sessions, setSessions] = useState<any[]>([]);

    useEffect(() => {
        const loaded = LogbookService.loadSessions();
        setSessions(loaded.reverse());
    }, []);

    const formatDate = (ts: string) =>
        new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    const totalSets = sessions.reduce((acc, s) =>
        acc + Object.values(s.exerciseStats as Record<string, number>).reduce((a: number, b: unknown) => a + (b as number), 0), 0);

    return (
        <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Sessions', value: sessions.length, color: 'text-primary' },
                    { label: 'Total Sets', value: totalSets, color: 'text-blue-400' },
                    { label: 'Letzte', value: sessions.length > 0 ? new Date(sessions[0].timestamp).toLocaleDateString('de-DE', { day: '2-digit', month: 'short' }) : '—', color: 'text-emerald-400' },
                ].map(stat => (
                    <div key={stat.label} className="p-4 bg-zinc-950 rounded-[20px] border border-white/5 text-center">
                        <div className="text-[9px] text-neutral-600 font-black uppercase tracking-widest mb-1">{stat.label}</div>
                        <div className={`text-2xl font-black italic ${stat.color}`}>{stat.value}</div>
                    </div>
                ))}
            </div>

            {/* Session List */}
            {sessions.length === 0 ? (
                <div className="text-center py-20">
                    <History size={40} className="mx-auto mb-4 text-neutral-800" />
                    <p className="text-sm text-neutral-600 font-medium italic">Noch keine Sessions dokumentiert.</p>
                    <p className="text-[11px] text-neutral-700 mt-1">Starte eine Session im Logbuch-Tab, um sie hier zu sehen.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.3em]">Letzte Sessions</h3>
                    {sessions.map((session, idx) => {
                        const setCount = Object.values(session.exerciseStats as Record<string, number>)
                            .reduce((a: number, b: unknown) => a + (b as number), 0);
                        const hasAlert = session.isLocked;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.03 }}
                                className="group p-5 bg-zinc-950 border border-white/5 rounded-[20px] hover:border-white/10 transition-all flex items-center gap-5"
                            >
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${
                                    hasAlert ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                }`}>
                                    <Calendar size={18} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-black text-white uppercase italic tracking-tight">
                                            {session.timestamp ? formatDate(session.timestamp) : 'Datum unbekannt'}
                                        </span>
                                        {hasAlert && (
                                            <span className="text-[8px] font-black text-red-400 uppercase bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                                                ZNS Kill-Switch
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1">
                                            <TrendingUp size={10} className="text-neutral-600" />
                                            <span className="text-[10px] text-neutral-500 font-bold">{setCount} Sets</span>
                                        </div>
                                        {session.lockReason && (
                                            <div className="flex items-center gap-1">
                                                <span className="text-[10px] text-neutral-600 font-bold italic truncate max-w-[180px]">{session.lockReason}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[9px] text-neutral-700 font-black uppercase">ZNS End</div>
                                    <div className={`text-lg font-black italic ${
                                        (session.currentZNSScore ?? 100) < 40 ? 'text-red-400' :
                                        (session.currentZNSScore ?? 100) < 70 ? 'text-amber-400' : 'text-emerald-400'
                                    }`}>
                                        {session.currentZNSScore ?? 100}%
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* ZNS Recovery Legend */}
            <div className="p-5 rounded-[20px] bg-zinc-950 border border-white/5">
                <div className="flex items-center gap-2 mb-3">
                    <BarChart3 size={14} className="text-primary" />
                    <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">ZNS Status Legende</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {[
                        { range: '> 70%', state: 'RECOVERED', color: 'text-emerald-400' },
                        { range: '40–70%', state: 'STRAINED', color: 'text-amber-400' },
                        { range: '20–40%', state: 'CRITICAL', color: 'text-orange-400' },
                        { range: '< 20%', state: 'OVERLOAD', color: 'text-red-400' },
                    ].map(s => (
                        <div key={s.state} className="flex items-center gap-2">
                            <div className={`text-[8px] font-black ${s.color}`}>{s.range}</div>
                            <div className={`text-[9px] font-black uppercase tracking-tighter ${s.color}`}>{s.state}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─── Main Wissensarchiv Component ─────────────────────────────────────────────
export const Wissensarchiv: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState<SubTab>('studien');
    const entries: KnowledgeEntry[] = knowledgeData as KnowledgeEntry[];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
                        Wissens<span className="text-primary">archiv</span>
                    </h2>
                    <p className="text-[10px] text-neutral-600 font-black uppercase tracking-[0.3em] mt-2">
                        Evidenzbasierte Sportwissenschaft · {entries.length} Quellen
                    </p>
                </div>

                {/* Sub-Tab Switcher */}
                <div className="flex gap-1 p-1 rounded-2xl bg-zinc-950 border border-white/5">
                    <button
                        onClick={() => setActiveSubTab('studien')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all ${
                            activeSubTab === 'studien'
                                ? 'bg-primary text-black shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                                : 'text-neutral-500 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        <BookOpen size={12} />
                        Studien & Pläne
                    </button>
                    <button
                        onClick={() => setActiveSubTab('historie')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all ${
                            activeSubTab === 'historie'
                                ? 'bg-primary text-black shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                                : 'text-neutral-500 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        <History size={12} />
                        Trainings-Historie
                    </button>
                </div>
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeSubTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {activeSubTab === 'studien' ? <StudienPanel /> : <HistoriePanel />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
