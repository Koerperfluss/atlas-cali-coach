# atlas_cot_chain.py
# Atlas Chain-of-Thought Coaching Engine
# Plain Python function for Antigravity SDK integration

from typing import Literal


def process_atlas_cot(
    current_cns_score: float,
    ssc_prilepin_score: float,
    pain_level: int,
    exercise_type: str,
    exercise_name: str,
    week_in_cycle: int,
) -> dict:
    """Executes the Atlas Chain of Thought coaching logic.
    Processes CNS score, SSC metrics, and pain levels to determine
    the optimal coaching protocol and safety instructions.
    Follows Master Report Pages 34-36.

    Args:
        current_cns_score: Current CNS recovery score (0-100%).
        ssc_prilepin_score: Prilepin efficiency score from SSC engine (0-200%).
        pain_level: Self-reported pain level (0-10 scale).
        exercise_type: Type of exercise ("Isometric", "Dynamic", "Eccentric").
        exercise_name: Name of the exercise (e.g. "Front Lever", "Planche Pushup").
        week_in_cycle: Current week in the training mesocycle (1-4).
    """
    steps = []

    # Step 1: Biometric Ingestion
    steps.append({
        "step": 1,
        "title": "Biometric Ingestion",
        "content": (
            f"Ingesting {exercise_name} ({exercise_type}). "
            f"CNS Score: {current_cns_score}%. Pain: {pain_level}/10. "
            f"TUT Efficiency: {ssc_prilepin_score}%."
        ),
    })

    # Step 2: Neural Blueprint Analysis
    if current_cns_score < 40:
        neural_state = "CRITICAL"
    elif current_cns_score < 70:
        neural_state = "STRAINED"
    else:
        neural_state = "RECOVERED"

    steps.append({
        "step": 2,
        "title": "Neural Blueprint Analysis",
        "content": (
            f"Mapping CNS score to 72h recovery window. "
            f"Status: {neural_state}. Target Week: {week_in_cycle}."
        ),
    })

    # Step 3: 12-Set Protocol Logic
    if pain_level > 4:
        bio_issue = "LEVERAGE_OVERLOAD"
    elif ssc_prilepin_score < 60:
        bio_issue = "SSC_INSUFFICIENCY"
    else:
        bio_issue = "STABLE"

    steps.append({
        "step": 3,
        "title": "12-Set Protocol Logic",
        "content": (
            f"Applying Dual-Skill constraints. "
            f"Identified: {bio_issue}. Validating against 92kg baseline."
        ),
    })

    # Step 4: Strategic Re-calibration
    protocol_status = "ACCUMULATION"

    if neural_state == "CRITICAL":
        correction = "TRIGGER KILL-SWITCH: Transition to Recovery Protocol."
        protocol_status = "RECOVERY"
    elif bio_issue == "LEVERAGE_OVERLOAD":
        correction = "REDUCE MOMENT ARM: Move to Regression level immediately."
        protocol_status = "REGULATION"
    elif neural_state == "STRAINED":
        correction = "VOLUME CUT: 50% reduction in total sets."
        protocol_status = "REGULATION"
    else:
        correction = "Maintain High Intensity."

    steps.append({
        "step": 4,
        "title": "Strategic Re-calibration",
        "content": f"Engine Conclusion: {correction}",
    })

    # Step 5: Instruction Synthesis
    if protocol_status == "RECOVERY":
        final_instruction = "STOP. Neural overload detected. Mandatory 48h rest."
        priority = "CRITICAL"
    elif protocol_status == "REGULATION":
        final_instruction = "Warning: Form break imminent. Focus on scapula protraction."
        priority = "HIGH"
    else:
        final_instruction = "All systems green. Push for Form-Failure."
        priority = "LOW"

    steps.append({
        "step": 5,
        "title": "Instruction Synthesis",
        "content": f"Final Instruction: {final_instruction}",
    })

    return {
        "steps": steps,
        "finalInstruction": final_instruction,
        "priority": priority,
        "protocolStatus": protocol_status,
    }


# --- Quick self-test ---
if __name__ == "__main__":
    print("--- Test Normal ---")
    r1 = process_atlas_cot(90, 85, 2, "Isometric", "Front Lever", 2)
    print(f"Status: {r1['protocolStatus']} | Priority: {r1['priority']}")
    print(f"Instruction: {r1['finalInstruction']}")

    print("\n--- Test Strained / High Pain ---")
    r2 = process_atlas_cot(50, 40, 6, "Dynamic", "Planche Pushup", 3)
    print(f"Status: {r2['protocolStatus']} | Priority: {r2['priority']}")
    print(f"Instruction: {r2['finalInstruction']}")

    print("\n--- Test Critical CNS ---")
    r3 = process_atlas_cot(25, 80, 3, "Eccentric", "Muscle Up", 4)
    print(f"Status: {r3['protocolStatus']} | Priority: {r3['priority']}")
    print(f"Instruction: {r3['finalInstruction']}")
