import SwiftUI
import SwiftData

/// The Biomechanical Eye of the ATLAS Coach.
/// Specifically designed to analyze the 3 Gates of the 5-5-5 system.
struct AtlasVisionDashboard: View {
    @State private var isAnalyzing = false
    @State private var currentGate = 0 // 0: Idle, 1: Top, 2: Horizontal, 3: Bottom
    @State private var progress: Double = 0.0
    
    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // MARK: - Video Analysis Stream
                ZStack {
                    RoundedRectangle(cornerRadius: 24)
                        .fill(Color.black)
                        .frame(height: 300)
                        .overlay(
                            VStack {
                                if isAnalyzing {
                                    ProgressView()
                                        .tint(.orange)
                                    Text("Analysiere Biomechanik...")
                                        .font(.caption)
                                        .foregroundColor(.orange)
                                        .padding(.top, 8)
                                } else {
                                    Image(systemName: "video.badge.plus")
                                        .font(.system(size: 40))
                                        .foregroundColor(.zinc)
                                    Text("Video hochladen oder Live-Check starten")
                                        .font(.caption)
                                        .foregroundColor(.zinc)
                                }
                            }
                        )
                    
                    // Vision Overlays (Simulation)
                    if isAnalyzing {
                        VStack {
                            Spacer()
                            HStack {
                                BadgeView(label: "Scapula: Protrahiert", color: .emerald)
                                BadgeView(label: "Becken: PPT Stabil", color: .emerald)
                                Spacer()
                                BadgeView(label: "Gate \(currentGate)", color: .orange)
                            }
                            .padding()
                        }
                    }
                }
                .padding(.horizontal)
                
                // MARK: - 5-5-5 Gate Control
                VStack(alignment: .leading, spacing: 16) {
                    Text("5-5-5 Gate Analysis")
                        .font(.headline)
                        .foregroundColor(.white)
                    
                    HStack(spacing: 12) {
                        GateIndicator(index: 1, label: "Top (45°)", isActive: currentGate == 1, progress: currentGate == 1 ? progress : (currentGate > 1 ? 1.0 : 0.0))
                        GateIndicator(index: 2, label: "Horiz.", isActive: currentGate == 2, progress: currentGate == 2 ? progress : (currentGate > 2 ? 1.0 : 0.0))
                        GateIndicator(index: 3, label: "Drop", isActive: currentGate == 3, progress: currentGate == 3 ? progress : 0.0)
                    }
                }
                .padding()
                .background(Color.zinc.opacity(0.2))
                .cornerRadius(20)
                .padding(.horizontal)
                
                // MARK: - Heavyweight Metrics
                VStack(alignment: .leading, spacing: 12) {
                    Text("Heavyweight Metrics (92kg)")
                        .font(.headline)
                        .foregroundColor(.white)
                    
                    HStack {
                        MetricCard(label: "Systemlast", value: "92kg", icon: "scalemass")
                        MetricCard(label: "Band-Ratio", value: "1:0.15", icon: "hand.raised.square")
                    }
                }
                .padding(.horizontal)
                
                // MARK: - Diagnostic Cues
                VStack(alignment: .leading, spacing: 12) {
                    Text("Atlas Diagnostic Cues")
                        .font(.headline)
                    
                    DiagnosticCardView(
                        target: "Front Lever",
                        issue: "Gate 2 Stability",
                        cue: "Schiebe das Schambein aktiv zum Bauchnabel (PPT)!",
                        intensity: "Hoch",
                        fasciaChain: "Vorderleitbahn"
                    )
                }
                .padding(.horizontal)
                
                Button(action: { simulateAnalysis() }) {
                    Text(isAnalyzing ? "Analyse stoppen" : "Start 5-5-5 Vision Check")
                        .font(.headline)
                        .foregroundColor(.black)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(isAnalyzing ? Color.zinc : Color.orange)
                        .cornerRadius(16)
                }
                .padding(.horizontal)
            }
            .padding(.vertical)
        }
        .background(Color.black.ignoresSafeArea())
        .navigationTitle("Vision Agent")
        .preferredColorScheme(.dark)
    }
    
    private func simulateAnalysis() {
        isAnalyzing.toggle()
        if isAnalyzing {
            currentGate = 1
            progress = 0
            Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { timer in
                if !isAnalyzing { timer.invalidate(); return }
                progress += 0.02
                if progress >= 1.0 {
                    progress = 0
                    currentGate += 1
                    if currentGate > 3 {
                        isAnalyzing = false
                        currentGate = 0
                        timer.invalidate()
                    }
                }
            }
        }
    }
}

// MARK: - Supporting Views

struct GateIndicator: View {
    let index: Int
    let label: String
    let isActive: Bool
    let progress: Double
    
    var body: some View {
        VStack {
            ZStack {
                Circle()
                    .stroke(Color.zinc.opacity(0.3), lineWidth: 4)
                Circle()
                    .trim(from: 0, to: progress)
                    .stroke(isActive ? Color.orange : (progress >= 1.0 ? Color.emerald : Color.zinc), lineWidth: 4)
                    .rotationEffect(.degrees(-90))
                
                Text("\(index)")
                    .font(.caption.bold())
                    .foregroundColor(.white)
            }
            .frame(width: 50, height: 50)
            
            Text(label)
                .font(.system(size: 10, weight: .medium))
                .foregroundColor(.zinc)
        }
        .frame(maxWidth: .infinity)
    }
}

struct MetricCard: View {
    let label: String
    let value: String
    let icon: String
    
    var body: some View {
        HStack {
            Image(systemName: icon)
                .foregroundColor(.orange)
            VStack(alignment: .leading) {
                Text(label)
                    .font(.caption2)
                    .foregroundColor(.zinc)
                Text(value)
                    .font(.subheadline.bold())
                    .foregroundColor(.white)
            }
            Spacer()
        }
        .padding()
        .background(Color.zinc.opacity(0.2))
        .cornerRadius(12)
    }
}

struct BadgeView: View {
    let label: String
    let color: Color
    
    var body: some View {
        Text(label)
            .font(.system(size: 10, weight: .bold))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(color.opacity(0.2))
            .foregroundColor(color)
            .clipShape(Capsule())
            .overlay(Capsule().stroke(color.opacity(0.5), lineWidth: 1))
    }
}

#Preview {
    AtlasVisionDashboard()
}
