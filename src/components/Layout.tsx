import React from 'react';
import { LayoutDashboard, Dumbbell, Calendar, History, Settings, Zap, BookOpen, Brain, Activity, Bot, User } from 'lucide-react';
import clsx from 'clsx';

interface LayoutProps {
    children: React.ReactNode;
    currentView: string;
    onNavigate: (_id: string) => void;
}

export const Layout = ({ children, currentView, onNavigate }: LayoutProps) => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'coaching', label: 'Atlas AI', icon: Brain },
        { id: 'weekly', label: 'Wochenplan', icon: Calendar },
        { id: 'workout', label: 'Logbuch', icon: Dumbbell },
        { id: 'gtg', label: 'GTG', icon: Zap },
        { id: 'plans', label: 'Meso-Pläne', icon: BookOpen },
        { id: 'analytics', label: 'Analytik', icon: Activity },
        { id: 'loki', label: 'System OS', icon: Settings },
        { id: 'history', label: 'Archiv', icon: History },
        { id: 'settings', label: 'Setup', icon: Settings },
    ];

    const mobileNavItems = [
        { id: 'coaching', label: 'COACH HUB', icon: Bot },
        { id: 'workout', label: 'TRAINING', icon: Dumbbell },
        { id: 'gtg', label: 'GTG', icon: Zap },
        { id: 'vision', label: 'VISION AI', icon: Activity },
        { id: 'settings', label: 'PROFIL', icon: User },
    ];

    const profileName = React.useMemo(() => {
        const raw = localStorage.getItem('atlas_user_profile');
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                return parsed.name || 'Athlete';
            } catch {
                return 'Athlete';
            }
        }
        return 'Athlete';
    }, []);

    return (
        <div className="min-h-screen bg-[#050505] text-gray-200 flex flex-col md:flex-row overflow-x-hidden">
            {/* Mobile Header */}
            <header className="md:hidden bg-[#0A0A0A] px-6 py-4 flex justify-between items-center border-b border-white/5 sticky top-0 z-40">
                <h1 className="text-sm font-black tracking-widest text-white uppercase italic">ANTIGRAVITY HUB</h1>
                <span className="text-[8px] bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20 font-black tracking-widest">V3.0 ACTIVE</span>
            </header>

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:flex-col justify-between w-64 h-screen border-r border-white/5 bg-[#0A0A0A] fixed left-0 top-0 z-40">
                <div className="p-6">
                    <h1 className="text-xl font-black text-white tracking-widest italic leading-none uppercase">ANTIGRAVITY HUB</h1>
                    <p className="text-[8px] font-black text-primary/60 uppercase tracking-[0.2em] mt-2">CALISTHENICS COACH ATLAS</p>
                </div>

                <div className="flex flex-col w-full px-4 gap-1 overflow-y-auto no-scrollbar py-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentView === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={clsx(
                                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left w-full',
                                    isActive
                                        ? 'text-primary bg-primary/10 border border-primary/20'
                                        : 'text-neutral-500 hover:text-neutral-200 hover:bg-white/5'
                                )}
                            >
                                <Icon size={18} className={clsx(isActive ? 'text-primary' : 'text-neutral-500')} />
                                <span className="text-xs font-bold uppercase tracking-wider">{item.label}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="p-4">
                    <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-black text-primary italic">{profileName[0]}</div>
                            <div>
                                <div className="text-xs font-black text-white">{profileName}</div>
                                <div className="text-[8px] text-neutral-500 uppercase font-bold tracking-widest">ATLAS ATHLETE</div>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Bottom Tab Bar (Floating Capsule Design) */}
            <nav className="md:hidden fixed bottom-6 left-4 right-4 z-50 flex justify-around items-center px-2 py-2.5 rounded-[24px] bg-[#0C0C0C]/85 border border-white/10 backdrop-blur-md shadow-[0_15px_40px_rgba(0,0,0,0.8)]">
                {mobileNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id || 
                        (item.id === 'coaching' && currentView === 'dashboard') ||
                        (item.id === 'vision' && currentView === 'analytics');
                    return (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className="flex flex-col items-center justify-center py-1 flex-1 relative transition-all active:scale-90"
                        >
                            <Icon size={20} className={clsx('transition-colors', isActive ? 'text-primary' : 'text-neutral-500')} />
                            <span className={clsx('text-[8px] font-black tracking-widest uppercase mt-1 transition-colors', isActive ? 'text-primary' : 'text-neutral-500')}>
                                {item.label}
                            </span>
                            {isActive && (
                                <div className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 p-4 md:p-8 pb-28 md:pb-8 overflow-y-auto min-h-screen">
                <div className="max-w-4xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};
