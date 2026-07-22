import { useAppState } from "../context/useAppState";
import { CoachingAssistantPage } from "./CoachingAssistantPage";
import { ProfilTab } from "./ProfilTab";
import { AnalyseTab } from "./AnalyseTab";
import { TrainingTab } from "./TrainingTab";
import { 
  Bot, 
  Scan, 
  User, 
  Dumbbell 
} from "lucide-react";

const tabs = [
  {
    label: "ATLAS AI",
    icon: (active: boolean) => <Bot size={20} strokeWidth={active ? 2.5 : 2} className={active ? "text-primary" : "text-neutral-500"} />,
  },
  {
    label: "Logbuch",
    icon: (active: boolean) => <Dumbbell size={20} strokeWidth={active ? 2.5 : 2} className={active ? "text-primary" : "text-neutral-500"} />,
  },
  {
    label: "Analytik",
    icon: (active: boolean) => <Scan size={20} strokeWidth={active ? 2.5 : 2} className={active ? "text-primary" : "text-neutral-500"} />,
  },
  {
    label: "Profile",
    icon: (active: boolean) => <User size={20} strokeWidth={active ? 2.5 : 2} className={active ? "text-primary" : "text-neutral-500"} />,
  },
];

export function MainApp() {
  const { activeTab, setActiveTab } = useAppState();

  const renderTab = () => {
    switch (activeTab) {
      case 0: return <CoachingAssistantPage />;
      case 1: return <TrainingTab />;
      case 2: return <AnalyseTab />;
      case 3: return <ProfilTab />;
      default: return <CoachingAssistantPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      <div className="flex-1 overflow-y-auto no-scrollbar mx-auto w-full max-w-[480px] pb-24">
        <div className="tab-content" key={activeTab}>
          {renderTab()}
        </div>
      </div>
      
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 px-4 pointer-events-none">
        <div className="flex w-full max-w-[440px] h-20 px-2 bg-surface/80 backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] pointer-events-auto">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              aria-label={tab.label}
              className={`flex-1 flex flex-col items-center justify-center gap-1.5 transition-all duration-500 ${activeTab === i ? 'scale-105' : 'opacity-40 hover:opacity-100'}`}
            >
              <div className={`p-2.5 rounded-2xl transition-all duration-500 ${activeTab === i ? 'bg-primary/10 shadow-[0_0_20px_rgba(255,115,0,0.1)]' : ''}`}>
                {tab.icon(activeTab === i)}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-[0.15em] ${activeTab === i ? 'text-primary' : 'text-neutral-500'}`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
