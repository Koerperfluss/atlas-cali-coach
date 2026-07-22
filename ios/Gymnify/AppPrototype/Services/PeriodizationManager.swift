import Foundation
import Observation

/// MARK: - Periodization Manager
/// Verantwortlich für die klinische Planung von Saschas Training (92kg Baseline).
/// Steuert Makro-, Meso- und Mikro-Zyklen.
@Observable
public class PeriodizationManager {
    
    public enum Phase: String {
        case accumulation = "Akkumulation (Volumen)"
        case intensification = "Intensivierung (Last)"
        case deload = "Deload (ZNS-Regeneration)"
        case testing = "Testing (Max-Hold)"
    }
    
    // Status
    public var currentWeek: Int = 1
    public var currentPhase: Phase = .accumulation
    public var totalWeeksInMacro: Int = 24 // 6 Monate
    
    /// Berechnet die Phase basierend auf der aktuellen Woche (5-Wochen-Mittelzyklus)
    public func updatePhase(for week: Int) {
        let cycleWeek = (week - 1) % 5 + 1
        
        switch cycleWeek {
        case 1...3:
            currentPhase = .accumulation
        case 4:
            currentPhase = .intensification
        case 5:
            currentPhase = .deload
        default:
            currentPhase = .accumulation
        }
    }
    
    /// Standard: 60s TUT (SSC Protokoll).
    public func recommendedSets(baseHoldTime: Double) -> Int {
        if baseHoldTime <= 0 { return 0 }
        let targetTUT = 60.0 // Sekunden (SSC Optimum)
        
        var adjustedTUT = targetTUT
        if currentPhase == .deload {
            adjustedTUT = targetTUT * 0.5 // 50% Volumen im Deload
        } else if currentPhase == .intensification {
            adjustedTUT = targetTUT * 0.8 // Höhere Intensität, weniger Volumen
        }
        
        return Int(ceil(adjustedTUT / baseHoldTime))
    }
    
    /// Clinical Reasoning: Prüft auf ZNS-Überlastung
    public func shouldTriggerEarlyDeload(readinessScore: Int) -> Bool {
        // Wenn readiness < 3 über 2 Tage -> Deload erzwingen
        return readinessScore < 3
    }
}
