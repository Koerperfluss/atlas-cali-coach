import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import type { TrainingPlan } from '../types';
import clsx from 'clsx';

interface PlanCardProps {
    plan: TrainingPlan;
    isSelected: boolean;
    onSelect: (planId: string) => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, isSelected, onSelect }) => {
    return (
        <div
            className={clsx(
                'card relative overflow-hidden transition-all duration-300 hover:-translate-y-1 cursor-pointer group',
                isSelected ? 'border-primary ring-1 ring-primary/50 bg-surface' : 'hover:border-white/20'
            )}
            onClick={() => onSelect(plan.id)}
        >
            {isSelected && (
                <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                    ACTIVE
                </div>
            )}

            <div className="mb-4">
                <h3 className={clsx("text-xl font-bold mb-2", isSelected ? "text-primary" : "text-white")}>
                    {plan.name}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                    {plan.description}
                </p>
            </div>

            <div className="space-y-3 mb-6">
                {plan.days.map((day) => (
                    <div key={day.id} className="flex items-center gap-3 text-sm text-gray-300">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                        <span>{day.name}</span>
                    </div>
                ))}
            </div>

            <button
                className={clsx(
                    "w-full py-2 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2",
                    isSelected
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-white/5 text-gray-300 hover:bg-white/10"
                )}
            >
                {isSelected ? (
                    <>
                        <Check size={16} /> Selected Plan
                    </>
                ) : (
                    <>
                        Select Plan <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </>
                )}
            </button>
        </div>
    );
};
