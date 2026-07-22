
import { CNSState } from '../core/ZNSManager';
import type { SSCMetrics } from '../core/SSCEngine';

export interface ReasoningStep {
    step: number;
    title: string;
    content: string;
}

export interface AtlasResponse {
    steps: ReasoningStep[];
    finalInstruction: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    protocolStatus: 'ACCUMULATION' | 'REGULATION' | 'RECOVERY';
}

/**
 * AtlasCoTChain - Chain of Thought Logic for Biomechanical Coaching
 * Gold Standard v10.2: Strictly following Page 34-36 of Master Report.
 */
export class AtlasCoTChain {
    public static process(
        currentCnsScore: number,
        sscMetrics: SSCMetrics,
        painLevel: number,
        exerciseType: string,
        exerciseName: string,
        weekInCycle: number
    ): AtlasResponse {
        const steps: ReasoningStep[] = [];
        let protocolStatus: AtlasResponse['protocolStatus'] = 'ACCUMULATION';

        // Step 1: Biometric Ingestion (ZNS + SSC)
        steps.push({
            step: 1,
            title: "Biometric Ingestion",
            content: `Ingesting ${exerciseName} (${exerciseType}). CNS Score: ${currentCnsScore}%. Pain: ${painLevel}/10. TUT Efficiency: ${sscMetrics.prilepinScore}%.`
        });

        // Step 2: Neural Blueprint Analysis
        let neuralState = CNSState.RECOVERED;
        if (currentCnsScore < 40) neuralState = CNSState.CRITICAL;
        else if (currentCnsScore < 70) neuralState = CNSState.STRAINED;
        
        steps.push({
            step: 2,
            title: "Neural Blueprint Analysis",
            content: `Mapping CNS score to 72h recovery window. Status: ${neuralState}. Target Week: ${weekInCycle}.`
        });

        // Step 3: 12-Set Protocol Logic (Report S. 34)
        let bioIssue = "STABLE";
        if (painLevel > 4) bioIssue = "LEVERAGE_OVERLOAD";
        else if (sscMetrics.prilepinScore < 60) bioIssue = "SSC_INSUFFICIENCY";

        steps.push({
            step: 3,
            title: "12-Set Protocol Logic",
            content: `Applying Dual-Skill constraints. Identified: ${bioIssue}. Validating against 92kg baseline.`
        });

        // Step 4: Strategic Re-calibration
        let correction = "Maintain High Intensity.";
        if (neuralState === CNSState.CRITICAL) {
            correction = "TRIGGER KILL-SWITCH: Transition to Recovery Protocol.";
            protocolStatus = 'RECOVERY';
        } else if (bioIssue === "LEVERAGE_OVERLOAD") {
            correction = "REDUCE MOMENT ARM: Move to Regression level immediately.";
            protocolStatus = 'REGULATION';
        } else if (neuralState === CNSState.STRAINED) {
            correction = "VOLUME CUT: 50% reduction in total sets.";
            protocolStatus = 'REGULATION';
        }

        steps.push({
            step: 4,
            title: "Strategic Re-calibration",
            content: `Engine Conclusion: ${correction}`
        });

        // Step 5: Instruction Synthesis (Gemini 3.5 Context)
        let finalInstruction = "All systems green. Push for Form-Failure.";
        let priority: AtlasResponse['priority'] = 'LOW';

        if (protocolStatus === 'RECOVERY') {
            finalInstruction = "STOP. Neural overload detected. Mandatory 48h rest.";
            priority = 'CRITICAL';
        } else if (protocolStatus === 'REGULATION') {
            finalInstruction = "Warning: Form break imminent. Focus on scapula protraction.";
            priority = 'HIGH';
        }

        steps.push({
            step: 5,
            title: "Instruction Synthesis",
            content: `Final Instruction: ${finalInstruction}`
        });

        return {
            steps,
            finalInstruction,
            priority,
            protocolStatus
        };
    }
}
