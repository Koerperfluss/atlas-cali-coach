
import { useState, useRef } from 'react';
import { 
    UploadCloud, 
    ShieldAlert, 
    CheckCircle2, 
    AlertTriangle, 
    Play, 
    FileVideo, 
    Clock, 
    Gauge, 
    RotateCcw
} from 'lucide-react';
import { VisionInterface as VisionService, type VideoAnalysisResult } from '../../services/VisionInterface';

export const VisionInterface = ({ exerciseId }: { exerciseId: string }) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [scanStep, setScanStep] = useState<string>('');
    const [result, setResult] = useState<VideoAnalysisResult | null>(null);
    const [hoveredPoint, setHoveredPoint] = useState<any | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideoFile(file);
            setVideoUrl(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('video/')) {
            setVideoFile(file);
            setVideoUrl(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const startAnalysis = async () => {
        if (!videoFile) return;
        setIsAnalyzing(true);
        setResult(null);

        const steps = [
            'Initialisiere Video-KI Engine...',
            'Extrahiere Keypoint-Koordinaten (MediaPipe)...',
            'Berechne Gelenk-Winkel (Hüfte & Lendenwirbelsäule)...',
            'Analysiere Scapula-Protraktion über die Zeit (92kg Last)...',
            'Gleiche mit ATLAS_KNOWLEDGE_BASE ab...',
            'Generiere biomechanische Telemetrie...'
        ];

        for (let i = 0; i < steps.length; i++) {
            setScanStep(steps[i]);
            await new Promise((resolve) => setTimeout(resolve, 800));
        }

        try {
            const analysis = await VisionService.analyzeVideo(videoFile, exerciseId);
            setResult(analysis);
        } catch (error) {
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const triggerReset = () => {
        setVideoFile(null);
        setVideoUrl(null);
        setResult(null);
        setHoveredPoint(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[40px] backdrop-blur-2xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Vision-AI Video Coach</h3>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">Dynamische Biomechanik-Überprüfung</p>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest transition-all duration-300 ${
                    isAnalyzing 
                    ? 'bg-amber-500/20 text-amber-500 animate-pulse' 
                    : result 
                    ? result.status === 'CRITICAL_VIOLATION' 
                        ? 'bg-red-500/20 text-red-500' 
                        : 'bg-emerald-500/20 text-emerald-500'
                    : 'bg-zinc-800 text-zinc-400'
                }`}>
                    {isAnalyzing ? 'KI-Scan läuft...' : result ? `Scan: ${result.status.replace('_', ' ')}` : 'Bereit für Upload'}
                </div>
            </div>

            {/* Main Workspace (Uploader / Player) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-4">
                    {!videoUrl ? (
                        <div 
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className="aspect-video bg-black/40 hover:bg-black/60 rounded-3xl border border-dashed border-white/10 hover:border-primary/40 transition-all cursor-pointer flex flex-col items-center justify-center p-6 text-center group"
                        >
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="video/*" 
                                className="hidden" 
                            />
                            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors mb-4">
                                <UploadCloud className="text-zinc-500 group-hover:text-primary transition-colors" size={28} />
                            </div>
                            <span className="text-sm font-bold text-white mb-1">Trainingsvideo hierhin ziehen</span>
                            <span className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">Klicke zum Durchsuchen (.mp4, .mov)</span>
                        </div>
                    ) : (
                        <div className="aspect-video bg-black rounded-3xl border border-white/5 relative overflow-hidden group">
                            <video 
                                src={videoUrl} 
                                controls 
                                className="w-full h-full object-contain"
                            />
                            {isAnalyzing && (
                                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center">
                                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                                    <span className="text-xs text-white font-mono uppercase tracking-wider animate-pulse">{scanStep}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {videoFile && !isAnalyzing && !result && (
                        <div className="flex gap-4">
                            <button
                                onClick={startAnalysis}
                                className="flex-1 py-3 bg-primary hover:bg-primary-hover text-black text-[10px] font-black uppercase rounded-2xl shadow-[0_0_20px_rgba(245,158,11,0.2)] flex items-center justify-center gap-2 tracking-widest transition-all"
                            >
                                <Play size={14} fill="currentColor" />
                                Video Biomechanik Scan Starten
                            </button>
                            <button
                                onClick={triggerReset}
                                className="px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl transition-all"
                                title="Abbrechen"
                            >
                                <RotateCcw size={16} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Analysis Details Panel */}
                <div className="md:col-span-5 flex flex-col justify-between">
                    {!result && !isAnalyzing && (
                        <div className="h-full border border-white/5 bg-zinc-950/40 rounded-3xl p-6 flex flex-col items-center justify-center text-center text-zinc-500 space-y-3">
                            <FileVideo size={36} className="text-zinc-700" />
                            <div>
                                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Keine Analyse vorhanden</h4>
                                <p className="text-[10px] max-w-[200px] mx-auto mt-1 leading-relaxed">Lade ein Video hoch und starte den Scan, um biomechanische Telemetrie auszuwerten.</p>
                            </div>
                        </div>
                    )}

                    {isAnalyzing && (
                        <div className="h-full border border-white/5 bg-zinc-950/40 rounded-3xl p-8 flex flex-col justify-center space-y-4">
                            <div className="h-1 bg-white/5 w-full rounded-full overflow-hidden relative">
                                <div className="absolute top-0 bottom-0 bg-primary w-1/2 rounded-full animate-infinite-loading" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black uppercase text-zinc-400 tracking-widest mb-1">Lade Video-Frames</h4>
                                <p className="text-[10px] text-zinc-500 italic">Vektor-Abgleich mit den biomechanischen Richtwerten der Körperfluss-Datenbank läuft...</p>
                            </div>
                        </div>
                    )}

                    {result && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            {/* Score Box */}
                            <div className="p-5 rounded-2xl border border-white/5 bg-zinc-950/50 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {result.status === 'CRITICAL_VIOLATION' ? (
                                            <ShieldAlert className="text-red-500" size={18} />
                                        ) : (
                                            <CheckCircle2 className="text-emerald-500" size={18} />
                                        )}
                                        <span className={`text-[10px] font-black uppercase tracking-wider ${
                                            result.status === 'CRITICAL_VIOLATION' ? 'text-red-500' : 'text-emerald-500'
                                        }`}>
                                            {result.status === 'CRITICAL_VIOLATION' ? 'Fehler Erkannt' : 'Form Optimal'}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-mono text-zinc-500">Score: {Math.round(result.overallScore * 100)}%</span>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-1.5 text-zinc-500 text-[8px] font-black uppercase tracking-wider mb-1">
                                            <Clock size={10} />
                                            Haltezeit (TUT)
                                        </div>
                                        <div className="text-xl font-black text-white font-mono">{result.tut}s <span className="text-xs text-zinc-500">/ {result.duration}s</span></div>
                                    </div>
                                    <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-1.5 text-zinc-500 text-[8px] font-black uppercase tracking-wider mb-1">
                                            <Gauge size={10} />
                                            PPT Stabilität
                                        </div>
                                        <div className={`text-xl font-black font-mono ${result.pptStabilityScore < 70 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {result.pptStabilityScore}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Timeline Slider / Interactive Points */}
                            <div className="space-y-2">
                                <span className="text-zinc-500 text-[8px] font-black uppercase tracking-[0.2em] block">Satz-Verlauf (Interaktive Zeitleiste)</span>
                                <div className="flex gap-1">
                                    {result.timeline.map((point) => (
                                        <div 
                                            key={point.second}
                                            onMouseEnter={() => setHoveredPoint(point)}
                                            onMouseLeave={() => setHoveredPoint(null)}
                                            className={`flex-1 h-8 rounded-lg cursor-pointer transition-all duration-200 border ${
                                                point.status === 'VIOLATION' 
                                                    ? 'bg-red-500/20 border-red-500/40 hover:bg-red-500/40' 
                                                    : point.status === 'WARNING' 
                                                        ? 'bg-amber-500/20 border-amber-500/40 hover:bg-amber-500/40' 
                                                        : 'bg-emerald-500/20 border-emerald-500/40 hover:bg-emerald-500/40'
                                            }`}
                                        />
                                    ))}
                                </div>
                                
                                {/* Timeline Popover Info */}
                                <div className="h-14 bg-black/40 border border-white/5 rounded-2xl px-4 py-2.5 flex flex-col justify-center">
                                    {hoveredPoint ? (
                                        <div className="flex items-center justify-between">
                                            <div className="min-width-0">
                                                <span className="text-[8px] font-black text-zinc-500 uppercase">Sekunde {hoveredPoint.second} · Hüfte: {hoveredPoint.hipAngle}°</span>
                                                <p className="text-[10px] text-white font-medium truncate">{hoveredPoint.notes || 'Haltungs-Ausrichtung stabil.'}</p>
                                            </div>
                                            <span className="text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 shrink-0">
                                                {hoveredPoint.scapulaState}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-[9px] text-zinc-500 italic block text-center">Fahre mit der Maus über die Timeline-Segmente für Live-Werte.</span>
                                    )}
                                </div>
                            </div>

                            {/* Weak Links & Corrections */}
                            <div className="space-y-3">
                                <div>
                                    <span className="text-zinc-500 text-[8px] font-black uppercase tracking-[0.2em] block mb-1">Gefundene Anomalien</span>
                                    {result.anomalies.map((a, i) => (
                                        <p key={i} className="text-xs text-red-400 font-medium flex items-start gap-1.5">
                                            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                                            {a}
                                        </p>
                                    ))}
                                </div>

                                <div className="pt-2 border-t border-white/5">
                                    <span className="text-zinc-500 text-[8px] font-black uppercase tracking-[0.2em] block mb-1.5">Korrektur-Empfehlung (Evidenz)</span>
                                    <ul className="space-y-1">
                                        {result.corrections.map((c, i) => (
                                            <li key={i} className="text-[10px] text-zinc-300 leading-relaxed list-disc list-inside">{c}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <button 
                                onClick={triggerReset}
                                className="w-full py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-white/5 hover:border-white/10 rounded-2xl text-[9px] text-zinc-400 uppercase font-black tracking-widest transition-all"
                            >
                                Anderes Video Scannen
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

