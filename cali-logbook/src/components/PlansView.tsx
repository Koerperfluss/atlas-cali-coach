import React from 'react';
import { useAppState } from '../context/useAppState';
import { PlanCard } from './PlanCard';

interface PlansViewProps {
    selectedPlanId: string;
    // eslint-disable-next-line no-unused-vars
    onSelectPlan: (planId: string) => void;
}

export const PlansView: React.FC<PlansViewProps> = ({ selectedPlanId, onSelectPlan }) => {
    const { availablePlans } = useAppState();
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Training Plans</h2>
                    <p className="text-gray-400 mt-1">Choose the optimization path that fits your goals.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availablePlans.map((plan) => (
                    <PlanCard
                        key={plan.id}
                        plan={plan}
                        isSelected={selectedPlanId === plan.id}
                        onSelect={() => onSelectPlan(plan.id)}
                    />
                ))}
            </div>
        </div>
    );
};
