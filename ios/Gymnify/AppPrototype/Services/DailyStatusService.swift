import Foundation

/// MARK: - Daily Status Service
/// Erfasst die täglichen Parameter (Schlaf, Gewicht, RPE), aber NUR für das Training.
public class DailyStatusService {
    
    public struct DayStatus {
        let date: Date
        let sleepHours: Double
        let bodyWeight: Double
        let subjectiveReadiness: Int // 1-10
    }
    
    private var history: [DayStatus] = []
    
    /// Berechnet den aktuellen Readiness-Score (0.0 - 1.0)
    public func calculateReadinessFactor(sleep: Double, rpe: Int) -> Double {
        var factor = 1.0
        
        // Schlaf-Abzug (< 7h ist kritisch für isometrische Skills bei 92kg)
        if sleep < 7.0 {
            factor -= 0.2
        }
        if sleep < 6.0 {
            factor -= 0.15
        }
        
        // Subjektive Erschöpfung
        if rpe < 5 {
            factor -= 0.3
        }
        
        return max(0.5, factor) // Minimum 50% Leistung, sonst Active Recovery
    }
    
    public func logStatus(_ status: DayStatus) {
        history.append(status)
    }
}
