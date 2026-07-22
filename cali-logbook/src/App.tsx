import * as React from 'react';
import { Layout } from './components/Layout';
import { PlansView } from './components/PlansView';
import { WeeklyView } from './components/WeeklyView';
import { GTGView } from './components/GTGView';
import { StatusCheck } from './components/StatusCheck';
// Removed unused PrintableMesoCycle
import { AppProvider } from './context/AppProvider';
import { useAppState } from './context/useAppState';
import { ApiKeyScreen } from './pages/ApiKeyScreen';

import { ArchivView } from './components/ArchivView';
import { LibraryView } from './components/LibraryView';
import { AnalyseTab } from './pages/AnalyseTab';
import { TrainingTab } from './pages/TrainingTab';
import { CoachingAssistantPage } from './pages/CoachingAssistantPage';
import { ProfilTab } from './pages/ProfilTab';
import { EvaluationPage } from './pages/EvaluationPage';
import { MarketingView } from './components/MarketingView';
import { Brain, History, Settings, Zap, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

function AppInner() {
  const [currentView, setCurrentView] = React.useState('dashboard');
  const { profile, setProfile, apiKey } = useAppState();

  const renderContent = () => {
    if (currentView === 'evaluation') {
      return <EvaluationPage onBack={() => setCurrentView('dashboard')} />;
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-10 pb-20">
            {/* Futuristic Dashboard Header */}
            <motion.header 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-8 bg-black/40 p-10 rounded-[60px] border border-white/5 backdrop-blur-3xl"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <a 
                    href="https://gen-lang-client-0285074833.web.app/logbook.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-all group/live"
                  >
                    <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Hub 3.0 Live ↗</span>
                  </a>
                  <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest border-l border-white/10 pl-3">
                    68kg Körper-Status
                  </div>
                </div>
                <h1 className="text-6xl font-black text-white italic tracking-tighter uppercase leading-none">
                  Antigravity <span className="text-primary">Zentrale</span>
                </h1>
                <p className="text-sm text-neutral-400 font-medium italic">Dein intelligenter Calisthenics-Coach für zuhause.</p>
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => setCurrentView('evaluation')}
                    className="px-6 py-3 rounded-2xl bg-primary text-black text-[10px] font-black uppercase tracking-widest shadow-[0_10px_20px_rgba(245,158,11,0.2)] hover:scale-105 transition-all active:scale-95"
                  >
                    Neuer Athleten-Scan
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                <div className="p-4 rounded-3xl bg-surface border border-white/5">
                  <div className="text-[9px] text-neutral-600 font-black uppercase mb-1">Anstrengung</div>
                  <div className="text-xl font-black text-white italic">7-8 <span className="text-primary text-[10px]">RPE</span></div>
                </div>
                <div className="p-4 rounded-3xl bg-surface border border-white/5">
                  <div className="text-[9px] text-neutral-600 font-black uppercase mb-1">Energie</div>
                  <div className="text-xl font-black text-green-500 italic">OPTIMAL</div>
                </div>
                <div className="p-4 rounded-3xl bg-surface border border-white/5">
                  <div className="text-[9px] text-neutral-600 font-black uppercase mb-1">Training-Phase</div>
                  <div className="text-[11px] font-bold text-white uppercase tracking-tighter">Kraftaufbau</div>
                </div>
                <div className="p-4 rounded-3xl bg-surface border border-white/5">
                  <div className="text-[9px] text-neutral-600 font-black uppercase mb-1">Woche</div>
                  <div className="text-xl font-black text-white italic">2</div>
                </div>
              </div>
            </motion.header>

            {/* The 5 Core Service Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Pillar 1: AI STUDIO */}
              <motion.button 
                whileHover={{ scale: 1.02, translateY: -8 }}
                onClick={() => window.open('https://aistudio.google.com/apps/767b15e8-16d2-4680-9654-e564d8a22d1e?showPreview=true&showAssistant=true', '_blank')} 
                className="group relative h-[320px] bg-surface/50 rounded-[56px] border border-white/5 hover:border-primary/40 transition-all duration-500 text-left overflow-hidden shadow-2xl backdrop-blur-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="p-10 relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-[24px] bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-black transition-all duration-500 shadow-lg group-hover:shadow-primary/20">
                      <Brain size={32} />
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] block mb-1">Atlas AI</span>
                       <span className="text-xs font-bold text-white italic">Unterstützt durch Google Cloud</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-3">Atlas KI</h3>
                  <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[240px]">Dein digitaler Assistent, der deine Technik analysiert und Tipps gibt.</p>
                  
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-neutral-600 font-black uppercase">Service</span>
                        <span className="text-[11px] text-primary font-bold">GEMINI 1.5 PRO</span>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-neutral-700 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </motion.button>

              {/* Pillar 2: GEN LANG CLIENT */}
              <motion.button 
                whileHover={{ scale: 1.02, translateY: -8 }}
                onClick={() => setCurrentView('workout')} 
                className="group relative h-[320px] bg-surface/50 rounded-[56px] border border-white/5 hover:border-blue-500/40 transition-all duration-500 text-left overflow-hidden shadow-2xl backdrop-blur-xl"
              >
                <div className="p-10 relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-[24px] bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500 shadow-lg group-hover:shadow-blue-500/20">
                      <History size={32} className="text-blue-400 group-hover:text-black" />
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] block mb-1">Logbook</span>
                       <span className="text-xs font-bold text-white italic">Aktiv</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-3">Logbuch</h3>
                  <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[240px]">Dein Trainingstagebuch: Hier hältst du alle Übungen und Erfolge fest.</p>
                  
                  <div className="mt-auto h-16 flex items-end gap-1.5 px-1 overflow-hidden">
                     {[40, 70, 45, 90, 65, 80, 100, 55, 75, 85].map((h, i) => (
                       <motion.div 
                        key={i} 
                        initial={{ height: 0 }} 
                        animate={{ height: `${h}%` }} 
                        className={`flex-1 rounded-t-md ${i === 6 ? 'bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.5)]' : 'bg-blue-500/20'}`} 
                       />
                     ))}
                  </div>
                </div>
              </motion.button>

              {/* Pillar 3: STITCH AI */}
              <motion.button 
                whileHover={{ scale: 1.02, translateY: -8 }}
                onClick={() => window.open('https://stitch.withgoogle.com/projects/3072411636997865471', '_blank')} 
                className="group relative h-[320px] bg-surface/50 rounded-[56px] border border-white/5 hover:border-amber-500/40 transition-all duration-500 text-left overflow-hidden shadow-2xl backdrop-blur-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="p-10 relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-[24px] bg-amber-500/10 flex items-center justify-center border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-black transition-all duration-500 shadow-lg group-hover:shadow-amber-500/20">
                      <Zap size={32} className="text-amber-500 group-hover:text-black" />
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] block mb-1">Stitch</span>
                       <span className="text-xs font-bold text-white italic">Intelligente Planung</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-3">Planer</h3>
                  <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[240px]">Die schlaue Automatik, die dein Training perfekt auf dich abstimmt.</p>
                  
                  <div className="mt-auto p-4 rounded-[24px] bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                     <span className="text-[10px] font-black text-amber-500 uppercase">Automation Ready</span>
                     <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  </div>
                </div>
              </motion.button>

              {/* Pillar 4: LOKI ROUTING */}
              <motion.button 
                whileHover={{ scale: 1.02, translateY: -8 }}
                onClick={() => setCurrentView('loki')} 
                className="group relative h-[320px] bg-surface/50 rounded-[56px] border border-white/5 hover:border-green-500/40 transition-all duration-500 text-left overflow-hidden shadow-2xl backdrop-blur-xl"
              >
                <div className="p-10 relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-[24px] bg-green-500/10 flex items-center justify-center border border-green-500/20 group-hover:bg-green-500 group-hover:text-black transition-all duration-500 shadow-lg group-hover:shadow-green-500/20">
                      <Settings size={32} className="text-green-500 group-hover:text-black" />
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black text-green-500 uppercase tracking-[0.2em] block mb-1">Local AI</span>
                       <span className="text-xs font-bold text-white italic">Sichere Verbindung</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-3">System</h3>
                  <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[240px]">Der Technik-Check für deine Sensoren und die Verbindung zum Coach.</p>
                  
                  <div className="mt-auto grid grid-cols-2 gap-4">
                     <div className="p-4 rounded-3xl bg-black/40 border border-white/5">
                        <span className="text-[8px] text-neutral-600 font-black uppercase block mb-1">Endpoint</span>
                        <span className="text-[11px] font-bold text-white italic">100.117.85.5</span>
                     </div>
                     <div className="p-4 rounded-3xl bg-black/40 border border-white/5">
                        <span className="text-[8px] text-neutral-600 font-black uppercase block mb-1">Logs</span>
                        <span className="text-[11px] font-bold text-green-500 italic">INGESTING</span>
                     </div>
                  </div>
                </div>
              </motion.button>

              {/* Pillar 5: LM STUDIO */}
              <motion.button 
                whileHover={{ scale: 1.02, translateY: -8 }}
                onClick={() => setCurrentView('vision')} 
                className="group relative h-[320px] bg-surface/50 rounded-[56px] border border-white/5 hover:border-purple-500/40 transition-all duration-500 text-left overflow-hidden shadow-2xl backdrop-blur-xl"
              >
                <div className="p-10 relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-[24px] bg-purple-500/10 flex items-center justify-center border border-purple-500/20 group-hover:bg-purple-500 group-hover:text-black transition-all duration-500 shadow-lg group-hover:shadow-purple-500/20">
                      <Zap size={32} className="text-purple-400 group-hover:text-black" />
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] block mb-1">Inference</span>
                       <span className="text-xs font-bold text-white italic">Analyse bereit</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-3">Video Check</h3>
                  <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[240px]">Schau dir deine Übungen in der Analyse an, um Fehler sofort zu sehen.</p>
                  
                  <div className="mt-auto p-5 rounded-[32px] bg-purple-500/5 border border-purple-500/10 flex items-center gap-4">
                     <div className="w-3 h-3 rounded-full bg-purple-500 animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
                     <span className="text-[11px] font-black text-white uppercase tracking-tighter italic">Llama-3-8B-Vision Loaded</span>
                  </div>
                </div>
              </motion.button>
            </div>
          </div>
        );
      case 'coaching':
        return !apiKey ? <ApiKeyScreen /> : <CoachingAssistantPage />;
      case 'weekly':
        return <WeeklyView selectedPlanId={profile.selectedPlanId} />;
      case 'workout':
        return <TrainingTab />;
      case 'loki':
        return <StatusCheck />; // System OS / Loki Monitoring
      case 'vision':
        return <AnalyseTab />; // Vision AI / LM Studio Interface
      case 'plans':
        return (
          <PlansView
            selectedPlanId={profile.selectedPlanId}
            onSelectPlan={(id) => setProfile({ ...profile, selectedPlanId: id })}
          />
        );
      case 'gtg':
        return <GTGView />;
      case 'knowledge':
        return <LibraryView />;
      case 'history':
        return <ArchivView />;
      case 'marketing':
        return <MarketingView />;
      case 'settings':
        return <ProfilTab />;
      default:
        return <CoachingAssistantPage />;
    }
  };



  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
