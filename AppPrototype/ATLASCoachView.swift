import SwiftUI

struct ATLASCoachView: View {
    let store: TrainingStore
    
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    // Coach Greeting
                    HStack(spacing: 15) {
                        Circle()
                            .fill(LinearGradient(colors: [.orange, .red], startPoint: .topLeading, endPoint: .bottomTrailing))
                            .frame(width: 60, height: 60)
                            .overlay(Image(systemName: "cpu").foregroundStyle(.white).font(.title))
                        
                        VStack(alignment: .leading) {
                            Text("ATLAS KI-Coach").font(.headline)
                            Text("Bereit für die Analyse, Sascha.").font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                    .padding()
                    .background(Color.white.opacity(0.05))
                    .cornerRadius(15)
                    
                    // Kinetic Chain Insights
                    VStack(alignment: .leading, spacing: 15) {
                        Text("Kinetic Chain Analyse").font(.title3).bold()
                        
                        DiagnosticCard(
                            target: "Planche (Straddle)",
                            issue: "Scapula Protraction Leak",
                            cue: "Drücke den Boden aktiv weg, stelle dir vor, du füllst den Raum zwischen den Schulterblättern.",
                            intensity: "Hoch"
                        )
                        
                        DiagnosticCard(
                            target: "Front Lever",
                            issue: "Hip Extension Drop",
                            cue: "Aktiviere die Gluteus-Muskulatur und ziehe die Stange zu deinen Hüften.",
                            intensity: "Mittel"
                        )
                    }
                    
                    // Training Logic (Calculated)
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Empfehlungen (Woche 2)").font(.title3).bold()
                        
                        RecommendationRow(
                            title: "Hold Time",
                            value: String(format: "%.1fs - %.1fs", store.frontLeverMax * 0.7, store.frontLeverMax * 0.8),
                            description: "70-80% Intensität für Volumen"
                        )
                        
                        RecommendationRow(
                            title: "Rest Time",
                            value: "180s - 240s",
                            description: "Vollständige ZNS-Erholung"
                        )
                    }
                    
                    Spacer()
                }
                .padding()
            }
            .navigationTitle("ATLAS Coach")
            .background(Color(red: 0.05, green: 0.07, blue: 0.1).ignoresSafeArea())
        }
    }
}

struct DiagnosticCard: View {
    let target: String
    let issue: String
    let cue: String
    let intensity: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(target).font(.caption).bold().padding(5).background(Color.orange.opacity(0.2)).cornerRadius(5)
                Spacer()
                Text("Priorität: \(intensity)").font(.caption2).foregroundStyle(.secondary)
            }
            Text(issue).font(.headline)
            Text(cue).font(.subheadline).foregroundStyle(.secondary)
        }
        .padding()
        .background(Color.white.opacity(0.05))
        .cornerRadius(12)
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.white.opacity(0.1), lineWidth: 1))
    }
}

struct RecommendationRow: View {
    let title: String
    let value: String
    let description: String
    
    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(title).font(.subheadline).foregroundStyle(.secondary)
                Text(value).font(.headline)
            }
            Spacer()
            Text(description).font(.caption).foregroundStyle(.orange)
        }
        .padding()
        .background(Color.white.opacity(0.03))
        .cornerRadius(10)
    }
}
