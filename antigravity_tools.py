# antigravity_tools.py
# Antigravity SDK Tools for Cali Atlas core logic
# Uses plain Python functions (the Antigravity SDK wraps them automatically)

from datetime import datetime, timedelta
from typing import Literal

# --- ZNS Engine: Neural Fatigue & Recovery ---

def calculate_zns_strain(last_peak_date_iso: str, intensity: float) -> dict:
    """Calculates the current neural strain based on a previous peak event.
    Uses the 72h Recovery Rule for systemic neural fatigue management.

    Args:
        last_peak_date_iso: ISO 8601 date string of the last peak training event (e.g. "2026-06-19T10:00:00").
        intensity: Training intensity from 0.0 to 1.0 (1.0 = maximal effort).
    """
    RECOVERY_WINDOW_HOURS = 72
    STRAIN_THRESHOLD = 80

    last_peak = datetime.fromisoformat(last_peak_date_iso)
    now = datetime.now()
    elapsed_hours = (now - last_peak).total_seconds() / 3600
    recovery_progress = min(1.0, elapsed_hours / RECOVERY_WINDOW_HOURS)

    # Strain decays linearly over 72h, weighted by initial intensity
    current_strain = max(0.0, (intensity * 100) * (1 - recovery_progress))

    if current_strain > STRAIN_THRESHOLD:
        status = "CRITICAL"
    elif current_strain > 40:
        status = "STRAINED"
    elif current_strain > 0:
        status = "RECOVERING"
    else:
        status = "RECOVERED"

    next_peak = last_peak + timedelta(hours=RECOVERY_WINDOW_HOURS)

    return {
        "currentStrain": round(current_strain, 1),
        "recoveryWindowHours": RECOVERY_WINDOW_HOURS,
        "status": status,
        "nextAvailablePeak": next_peak.isoformat(),
    }


# --- SSC Engine: Specific Strength Capacity & TUT ---

def calculate_ssc_metrics(weight: float, reps: int, tempo: str, rm: float = 0.0) -> dict:
    """Calculates SSC results including estimated 1RM, intensity, volume load, TUT, and Prilepin score.

    Args:
        weight: Weight used in kg.
        reps: Number of repetitions (or seconds for isometrics).
        tempo: Tempo string in format "eccentric-isometric-concentric-isometric" (e.g. "3-0-1-0").
        rm: Known 1RM in kg. If 0 or not provided, it will be estimated via Epley formula.
    """
    # Epley Formula for estimated 1RM
    calculated_1rm = rm if rm > 0 else weight * (1 + reps / 30)
    intensity_percentage = (weight / calculated_1rm) * 100 if calculated_1rm > 0 else 0

    volume_load = weight * reps

    # TUT calculation from tempo
    parts = list(map(int, tempo.split("-")))
    if len(parts) != 4:
        return {"error": "Invalid tempo format. Expected 'e-i-c-i' (e.g. '3-0-1-0')"}
    tut = sum(parts) * reps

    # Prilepin Analysis (simplified)
    optimal_reps = 4
    optimal_intensity = 80
    prilepin_score = (reps / optimal_reps) * (intensity_percentage / optimal_intensity) * 100

    return {
        "calculated1RM": round(calculated_1rm, 1),
        "intensityPercentage": round(intensity_percentage, 1),
        "volumeLoad": round(volume_load, 1),
        "tut": tut,
        "prilepinScore": round(prilepin_score, 1),
    }


# --- Quick self-test ---
if __name__ == "__main__":
    print("--- Testing ZNS Engine ---")
    res = calculate_zns_strain("2026-06-19T10:00:00", 0.9)
    print(f"ZNS: {res}")

    print("\n--- Testing SSC Engine ---")
    res = calculate_ssc_metrics(80.0, 5, "3-0-1-0")
    print(f"SSC: {res}")

    print("\n--- Testing SSC with known 1RM ---")
    res = calculate_ssc_metrics(80.0, 3, "2-0-2-0", rm=100.0)
    print(f"SSC: {res}")
