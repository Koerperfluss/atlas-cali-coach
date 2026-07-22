import Foundation
import SwiftUI
import Combine

// MARK: - ATLAS Scientific Engine V9.0 (Dynamic Edition)
public enum SkillType {
    case frontLever, planche, handstand
}

public enum ProgressionLevel {
    case tuck, advancedTuck, straddle, halfLay, full
}

// MARK: - API Integration Structures
public struct IOSAppLogic: Codable {
    public let clusterTimer: ClusterTimerLogic?
    public let leverageModifier: LeverageModifierLogic?
    public let killSwitch: KillSwitchLogic?
}

public struct ClusterTimerLogic: Codable {
    public let active: Bool
    public let durationSeconds: Int
    public let targetExerciseIds: [String]
}

public struct LeverageModifierLogic: Codable {
    public let triggerCondition: String
    public let action: String
    public let targetExerciseIds: [String]
}

public struct KillSwitchLogic: Codable {
    public let preSetCheckRequired: Bool
    public let checkMessage: String?
    public let triggerSubject: String
    public let fallbackAction: String
}

public class ScientificEngine: ObservableObject {
    public static let shared = ScientificEngine()
    
    @Published public var activeAppLogic: IOSAppLogic? = nil
    
    public func loadHighFrequencyLogic() {
        // Mock loading JSON structure dynamically representing the new API
        let jsonString = """
        {
          "clusterTimer": {
            "active": true,
            "durationSeconds": 15,
            "targetExerciseIds": ["straddle", "cluster"]
          },
          "leverageModifier": {
            "triggerCondition": "LWS_PAIN_GT_3",
            "action": "BEND_KNEES_5CM",
            "targetExerciseIds": ["5-5-5-negatives", "5-5-5", "negative"]
          },
          "killSwitch": {
            "preSetCheckRequired": true,
            "checkMessage": "Schmerz-Check",
            "triggerSubject": "PSOAS_TRIGGER",
            "fallbackAction": "SWITCH_TO_ECCENTRIC_HIP_FIT"
          }
        }
        """
        if let data = jsonString.data(using: .utf8) {
            do {
                self.activeAppLogic = try JSONDecoder().decode(IOSAppLogic.self, from: data)
            } catch {
                print("Failed to decode IOSAppLogic: \(error)")
            }
        }
    }
    
    // Dynamic Athlete Data (Defaults to 92kg / 185cm)
    @Published public var bodyWeight: Double = 92.0
    @Published public var height: Double = 185.0
    @Published public var readinessScore: Int = 10 // 1-10
    @Published public var sleepHours: Double = 8.0
    
    // Dynamic Optimization Factors (Scaled by athlete weight)
    public var plancheNegativeIntensityFactor: Double {
        // Skaliert den Faktor basierend auf dem aktuellen Körpergewicht (Baseline-Ratio: 2.36 bei 92kg)
        let baseRatio = 2.36
        return baseRatio * (bodyWeight / 92.0)
    }
    public let bandedFLAssistanceFactor: Double = 1.45
    
    /// ZNS-Limit: Bei höherem Gewicht steigt die systemische Last.
    public var maxTrainingDaysPerWeek: Int {
        return bodyWeight > 100.0 ? 4 : 5
    }
    
    // Performance Markers
    public var lastHoldTime: Double = 0.0
    public var hasProtractionLeak: Bool = false
    public var hasPPTLoss: Bool = false
    public var sorenessLevel: Int = 0 // 1-10
    public var formQuality: String = "clean" // "clean", "breaking", "failed"
    
    public init(bodyWeight: Double = 92.0, height: Double = 185.0) {
        self.bodyWeight = bodyWeight
        self.height = height
    }
    
    /// 5-5-5 Gate Protocol: Prüft ob der Athlet ins nächste Gate wechseln darf.
    public func canProgressToGate(currentGate: Int, holdTime: Double, formQuality: String) -> Bool {
        // PPT Veto: Bei Formverlust ist kein Progress erlaubt.
        if formQuality != "clean" { return false }
        
        // 5s Threshold für das aktuelle Gate.
        return holdTime >= 5.0
    }

    /// Steady State Training Cycle (SSC) Logic
    /// Erfordert 8-12 Wochen Haltezeit-Stagnation zur Sehnen-Adaptation.
    public func checkSSCProgression(weeksAtCurrentLevel: Int) -> String {
        if weeksAtCurrentLevel < 8 {
            return "HOLD! Sehnen-Adaptation läuft (Woche \(weeksAtCurrentLevel)/8). Kein Progress erlaubt."
        } else {
            return "READY. Strukturelle Integrität für nächste Progression erreicht."
        }
    }
    
    /// ZNS-Management (High/Low CNS Model)
    public func getCNSStatus() -> String {
        if sleepHours < 7.0 || readinessScore < 5 {
            return "LOW CNS DAY: Nur Mobilität & Zone 2. Keine Max-Holds!"
        }
        return "HIGH CNS DAY: Max Intensity / Low Volume (3-5s Sets)."
    }
    
    /// WINDSURF-PORT: Hold Degradation Index.
    /// Erkennt akute Ermüdung, wenn die Haltezeit über die Sätze um > 30% abfällt.
    public func checkHoldDegradation(holdTimes: [Double]) -> Bool {
        guard holdTimes.count >= 2 else { return false }
        guard let first = holdTimes.first, let last = holdTimes.last, first > 0 else { return false }
        return (last / first) < 0.7
    }

    /// Empfohlene Pause für ZNS-Erholung (3-8 Min für Isometrien)
    /// 92kg Optimized: RPE 10 erfordert volle 6 Minuten (360s).
    public func recommendedRestTime(intensity: Double) -> Int {
        if intensity >= 1.0 {
            return 360 // 6 Min für RPE 10 (Validated Baseline)
        } else if intensity >= 0.9 {
            return 300 // 5 Min für RPE 9
        }
        return 180 // 3 Min Baseline
    }

    /// WINDSURF-PORT: Psoas Stress Detection (Swift Implementation)
    /// 92kg Baseline: Hohe Soreness + Formverlust = Psoas-Gefahr.
    public func detectPsoasOverload() -> Bool {
        let highSoreness = sorenessLevel >= 8
        let isFLProgression = true // Kontext-basiert in der App-Logik
        let formFailure = formQuality == "breaking" || formQuality == "failed"
        return highSoreness && formFailure && isFLProgression
    }

    /// Autoregulation Logic for the 5-5-5 System
    public func getAutoregulatedAdjustment() -> (action: String, deltaHold: Double, reason: String) {
        if detectPsoasOverload() {
            return ("psoas_rest", -0.3, "Hoher Psoas-Stress (Hüftbeuger) + Formverlust. Reduktion zwingend.")
        }
        
        if formQuality == "failed" {
            return ("regress", -0.2, "Form-Versagen in der Session. Regression auf leichtere Variante.")
        }
        
        if sleepHours < 6.0 || readinessScore < 4 {
            return ("reduce", -0.1, "Ungenügende Erholung (ZNS/Schlaf). Volumen reduzieren.")
        }
        
        // 5-5-5 Target Check (Simplified for Prototyping)
        if lastHoldTime >= 5.0 && formQuality == "clean" {
            return ("increase", 0.1, "5s Hold sauber erreicht. Intensität leicht steigern.")
        }
        
        return ("maintain", 0.0, "Session-Parameter stabil. Training nach Plan fortsetzen.")
    }
}
