import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import type { TrainingPlan, TrainingDay } from '../context/AppTypes';

interface PlanCardProps {
    plan: TrainingPlan;
    // eslint-disable-next-line no-unused-vars
    onSelect: (plan: TrainingPlan) => void;
    isSelected?: boolean;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, onSelect, isSelected = false }) => {
    return (
        <div 
            className={`p-6 rounded-2xl border transition-all duration-300 cursor-pointer group relative bg-surface ${
                isSelected 
                    ? 'border-primary ring-1 ring-primary/50 shadow-[0_0_20px_rgba(var(--primary-rgb),0.15)]' 
                    : 'border-white/5 hover:border-white/20'
            }`}
            onClick={() => onSelect(plan)}
        >
            <div className="mb-6">
                <div className="flex justify-between items-start mb-2">
                    <h3 className={`text-xl font-bold transition-colors ${isSelected ? 'text-primary' : 'text-white group-hover:text-primary'}`}>
                        {plan.name}
                    </h3>
                    {isSelected && (
                        <div className="bg-primary/20 text-primary p-1 rounded-full">
                            <Check size={14} />
                        </div>
                    )}
                </div>
                <p className="text-gray-400 text-sm leading-relaxed">{plan.description}</p>
            </div>

            <div className="space-y-3 mb-8">
                {plan.days.map((day: TrainingDay) => (
                    <div key={day.id} className="flex items-center gap-3 text-sm text-gray-300">
                        <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-primary' : 'bg-primary/30'}`} />
                        <span className={isSelected ? 'text-white' : 'text-gray-400'}>{day.name}</span>
                    </div>
                ))}
            </div>

            <div
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                    isSelected
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "bg-white/5 text-gray-300 group-hover:bg-white/10"
                }`}
            >
                {isSelected ? (
                    <>Selected Path</>
                ) : (
                    <>
                        Start This Path <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                )}
            </div>
        </div>
    );
};
