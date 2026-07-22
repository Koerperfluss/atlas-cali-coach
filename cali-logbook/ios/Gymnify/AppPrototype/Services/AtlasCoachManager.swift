import Foundation
import Observation

/// MARK: - ATLAS Coach Manager (92kg Orchestrator)
/// Orchestriert die ScientificEngine und PeriodizationManager für Sascha (92kg Baseline).
@Observable
public class AtlasCoachManager {
    private var engine: ScientificEngine
    private var periodization: PeriodizationManager
    
    public init(engine: ScientificEngine, periodization: PeriodizationManager) {
        self.engine = engine
        self.periodization = periodization
    }
    
    /// Validiert den Trainingsplan basierend auf dem aktuellen Körpergewicht.
    /// Gibt eine Warnung zurück, wenn das ZNS-Risiko zu hoch ist.
    public func validateTrainingSplit(daysPerWeek: Int) -> String? {
        if daysPerWeek > engine.maxTrainingDaysPerWeek {
            return "WARNUNG: Bei \(engine.bodyWeight)kg Körpergewicht sind > \(engine.maxTrainingDaysPerWeek) Trainingstage/Woche ein ZNS-Risiko. Split reduzieren."
        }
        return nil
    }
    
    /// Berechnet die Ziel-Intensität für Planche Negatives (Athlete Optimized).
    /// Nutzt die dynamische Skalierung basierend auf dem aktuellen Körpergewicht.
    public func calculatePlancheNegativeIntensity() -> Double {
        return engine.bodyWeight * engine.plancheNegativeIntensityFactor
    }
    
    /// 5-5-5 System Check: Bewertet die Satzqualität für die automatische Steigerung.
    public func evaluateHoldQuality(holdTime: Double, rpe: Int, form: String) -> String {
        if holdTime >= 5.0 && rpe <= 8 && form == "clean" {
            return "READY: 5-5-5 Bedingung erfüllt. Steigerung um +5 Einheiten empfohlen."
        }
        return "MAINTAIN: Volumen / Sehnen-Adaptation priorisieren."
    }

    /// Berechnet die Entlastung für Banded Front Lever.
    public func calculateBandedFLAssistance() -> Double {
        return engine.bandedFLAssistanceFactor // Validierte Baseline für 92kg
    }
    
    /// Gibt das Erholungsprotokoll für Hochintensitäts-Sätze zurück.
    public func getRecoveryProtocol(intensity: Double) -> String {
        let restTime = engine.recommendedRestTime(intensity: intensity)
        return "ZNS-Schutz aktiv: \(restTime / 60) Minuten Pause (360s) zwischen den Sätzen einhalten."
    }
}
