import React from 'react';
import { useAppState } from '../context/useAppState';
import { Shield, User, Key, HardDrive } from 'lucide-react';

export const SettingsPage: React.FC = () => {
    const { profile, setProfile, apiKey, setApiKey } = useAppState();

    const updateWeight = (e: React.ChangeEvent<HTMLInputElement>) => {
        setProfile({ ...profile, bodyweight_kg: parseFloat(e.target.value) || 0 });
    };

    return (
        <div className="space-y-8 max-w-2xl">
            <header>
                <h2 className="text-3xl font-bold text-white italic tracking-tight uppercase">System Settings</h2>
                <p className="text-gray-500 text-sm mt-1 uppercase font-black tracking-widest">Configuration & Biometric Override</p>
            </header>

            {/* Profile Section */}
            <div className="card p-6 bg-surface border border-white/5 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <User className="text-primary" size={20} />
                    <h3 className="font-bold text-white uppercase tracking-tight text-sm">Athlete Profile</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Bodyweight (KG)</label>
                        <input 
                            type="number" 
                            value={profile.bodyweight_kg} 
                            onChange={updateWeight}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-primary/50 transition-all"
                        />
                        <p className="text-[9px] text-accent italic">Critical: Used for ATLAS Vision stress calculation.</p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Training Level</label>
                        <select 
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none"
                            value={profile.experience}
                            onChange={(e) => setProfile({...profile, experience: e.target.value})}
                        >
                            <option>Novice</option>
                            <option>Intermediate</option>
                            <option>Advanced</option>
                            <option>Elite</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* API & Cloud Section */}
            <div className="card p-6 bg-surface border border-white/5 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <Key className="text-primary" size={20} />
                    <h3 className="font-bold text-white uppercase tracking-tight text-sm">Cloud Infrastructure</h3>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Google AI API Key</label>
                    <div className="relative">
                        <input 
                            type="password" 
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-mono text-sm outline-none focus:border-primary/50 transition-all"
                            placeholder="AIzaSy..."
                        />
                        <Shield className="absolute right-4 top-3.5 text-green-500/50" size={16} />
                    </div>
                </div>
            </div>

            <footer className="pt-10 flex justify-between items-center opacity-30 grayscale hover:opacity-100 transition-all cursor-default">
                <div className="flex items-center gap-2">
                    <HardDrive size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Cloud-Native Version 4.2.0</span>
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest">gen-lang-client Project</div>
            </footer>
        </div>
    );
};
