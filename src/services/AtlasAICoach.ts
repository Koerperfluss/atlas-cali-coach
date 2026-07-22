import { ZNSManager } from '../core/ZNSManager';
import { SSCEngine } from '../core/SSCEngine';
import { AtlasCoTChain } from './AtlasCoTChain';

export interface CoachingInstruction {
    type: 'CUE' | 'WARNING' | 'STOP' | 'SCIENCE' | 'REASONING';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
    scienceBasis: string;
    steps?: any[];
}

/**
 * AtlasAICoach - Powered by Google Gemini 3.5 Flash
 * Gold Standard v10.2: Real-time Biomechanical Reasoning.
 */
export class AtlasAICoach {

    /**
     * Integrates CoT Chain reasoning into the final instruction set.
     */
    static analyzeSession(
        painLevel: number,
        exerciseType: string,
        exerciseName: string,
        week: number
    ): CoachingInstruction[] {
        const cnsScore = ZNSManager.getCurrentScore();
        const ssc = SSCEngine.analyzeSet("3-0-1-0", 0, 100, 1); // Mocked for now, needs real sensor integration
        
        const reasoning = AtlasCoTChain.process(cnsScore, ssc, painLevel, exerciseType, exerciseName, week);
        const instructions: CoachingInstruction[] = [];

        // 1. Add Reasoning Chain as a transparent instruction
        instructions.push({
            type: 'REASONING',
            priority: 'LOW',
            message: reasoning.finalInstruction,
            scienceBasis: 'Chain of Thought (CoT) Reasoning active.',
            steps: reasoning.steps
        });

        // 2. High-Priority Alert Mapping
        if (reasoning.priority === 'CRITICAL') {
            instructions.push({
                type: 'STOP',
                priority: 'CRITICAL',
                message: reasoning.finalInstruction,
                scienceBasis: 'ZNS Overload detected via Page 34 Protocol.'
            });
        } else if (reasoning.priority === 'HIGH') {
            instructions.push({
                type: 'WARNING',
                priority: 'HIGH',
                message: reasoning.finalInstruction,
                scienceBasis: 'Biomechanical deviation identified in current biometric stream.'
            });
        }

        return instructions;
    }
}
