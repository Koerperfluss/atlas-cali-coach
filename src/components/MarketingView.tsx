import React from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, DollarSign, Rocket, ShieldCheck } from 'lucide-react';

export const MarketingView: React.FC = () => {
  const strategies = [
    {
      title: "Premium positioning",
      desc: "Branding as an 'Elite Calisthenics OS' for high-performance athletes.",
      icon: Target,
      color: "text-primary"
    },
    {
      title: "Subscription model",
      desc: "Tiered access: Basic Logbook, AI Coaching Pro, and Team/Studio License.",
      icon: DollarSign,
      color: "text-green-500"
    },
    {
      title: "Scalability",
      desc: "Ready for multi-tenant deployment via Tailscale/Cloudflare infrastructure.",
      icon: Rocket,
      color: "text-blue-500"
    }
  ];

  return (
    <div className="space-y-8 pb-10">
      <header className="relative py-10 px-8 rounded-[48px] bg-gradient-to-br from-primary/20 to-transparent border border-white/10 overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-2">Marketing & Strategy</h2>
          <p className="text-neutral-500 font-medium">App Optimization for Global Exit & Scalability</p>
        </div>
        <div className="absolute top-0 right-0 p-12 opacity-5">
          <TrendingUp size={160} className="text-primary" />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {strategies.map((s, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 bg-surface rounded-[40px] border border-white/5 hover:border-primary/30 transition-all group"
          >
            <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${s.color}`}>
              <s.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
            <p className="text-sm text-neutral-500 leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-surface rounded-[48px] border border-white/5 p-10 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-6 flex items-center gap-3">
              <ShieldCheck className="text-primary" />
              Exit-Ready Optimization
            </h3>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <span className="text-neutral-400"><strong className="text-white">Clean Architecture:</strong> SharedCoachCore implementation for modularity.</span>
              </li>
              <li className="flex gap-3 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <span className="text-neutral-400"><strong className="text-white">Security:</strong> Encrypted local storage and private Tailscale networking.</span>
              </li>
              <li className="flex gap-3 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <span className="text-neutral-400"><strong className="text-white">Data Insights:</strong> Integrated user analytics for retention tracking.</span>
              </li>
            </ul>
          </div>
          <div className="p-8 rounded-[32px] bg-black/40 border border-white/5 backdrop-blur-xl">
             <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-black text-primary uppercase tracking-widest">Market Valuation</span>
                <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold">+12.5% MoM</span>
             </div>
             <div className="space-y-6">
                <div>
                   <div className="flex justify-between text-xs mb-2">
                      <span className="text-neutral-500">Feature Readiness</span>
                      <span className="text-white font-bold">92%</span>
                   </div>
                   <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-[92%]" />
                   </div>
                </div>
                <div>
                   <div className="flex justify-between text-xs mb-2">
                      <span className="text-neutral-500">Scalability Index</span>
                      <span className="text-white font-bold">88%</span>
                   </div>
                   <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[88%]" />
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
