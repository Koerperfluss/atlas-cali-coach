import Foundation
import SwiftUI

// MARK: - Vision Analysis V1.0
public struct BiomechanicAnalysis {
    let skill: SkillType
    let formQuality: String // "clean", "breaking", "failed"
    let pptStable: Bool
    let scapulaProtraction: Bool
    let weeklinks: [String]
    let corrections: [String]
}

public class VisionRAGService: ObservableObject {
    public static let shared = VisionRAGService()
    
    /// Analysiert ein Video-Frame oder Metadaten basierend auf Saschas Schwachstellen (92kg).
    public func analyzeBiomechanics(for skill: SkillType, videoData: Data?) -> BiomechanicAnalysis {
        // Mock-Logik: In der echten App würde hier ein Gemini-Vision Modell oder Pose-Detection laufen.
        // Die Logik basiert auf Saschas spezifischem 'Scapula-Leak' bei 92kg.
        
        let analysis: BiomechanicAnalysis
        
        switch skill {
        case .frontLever:
            analysis = BiomechanicAnalysis(
                skill: .frontLever,
                formQuality: "breaking",
                pptStable: false,
                scapulaProtraction: true,
                weeklinks: ["Hüfte sackt leicht ab", "PPT Veto: Core verliert Spannung"],
                corrections: ["Fokus auf Hollow Body", "Hüfte aktiv nach vorne schieben (PPT)"]
            )
        case .planche:
            analysis = BiomechanicAnalysis(
                skill: .planche,
                formQuality: "clean",
                pptStable: true,
                scapulaProtraction: false,
                weeklinks: ["Keine Scapula Protraktion (Leak)"],
                corrections: ["Lean aktiv erhöhen", "Schulterblätter auseinander schieben"]
            )
        case .handstand:
            analysis = BiomechanicAnalysis(
                skill: .handstand,
                formQuality: "clean",
                pptStable: true,
                scapulaProtraction: true,
                weeklinks: [],
                corrections: ["Schulter-Elevation beibehalten"]
            )
        }
        
        return analysis
    }
    
    /// RAG-Lookup: Holt spezifisches Wissen aus den 246+ Studien.
    public func knowledgeLookup(topic: String) -> String {
        // Mock-Knowledge Base (basierend auf 'Evidenzbasierte_Sport_Calisthenics_Kompendium.md')
        if topic.contains("Front Lever") {
            return "Oranchuk (2019): Isometrisches Training an langen Muskellängen (FL) erzielt Hypertrophie-Raten von 0,86-1,69% pro Woche. Erfordert 60s TUT pro Einheit."
        } else if topic.contains("ZNS") {
            return "Zourdos (2016): RPE >9 erfordert längere Regenerationszyklen (48h+) zur Vermeidung von ZNS-Fatigue."
        }
        return "Keine spezifischen Studienergebnisse gefunden."
    }
}
