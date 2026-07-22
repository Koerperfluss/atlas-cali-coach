import SwiftUI
import SwiftData

// MARK: - Vision Analysis Dashboard (Atlas Coach Vision)
struct VisionAnalysisDashboard: View {
    @Environment(\.modelContext) private var modelContext
    @EnvironmentObject var visionRAG: VisionRAGService
    @EnvironmentObject var engine: ScientificEngine
    
    @Query(sort: \Exercise.name) var exercises: [Exercise]
    
    @State private var selectedExercise: Exercise?
    @State private var analysis: BiomechanicAnalysis?
    @State private var isAnalyzing = false
    
    var body: some View {
        ZStack {
            Color.darkBackground.ignoresSafeArea()
            
            // Background glow
            Circle()
                .fill(Color.gymnasticsOrange.opacity(0.03))
                .frame(width: 500, height: 500)
                .blur(radius: 100)
                .offset(x: 100, y: -200)
            
            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 30) {
                    // Header
                    VStack(alignment: .leading, spacing: 8) {
                        Text("VISION CORE TELEMETRY")
                            .font(.system(size: 10, weight: .black, design: .monospaced))
                            .tracking(3)
                            .foregroundStyle(.orange)
                        
                        Text("SYSTEM: KINETIC CHAIN ANALYSIS")
                            .font(.system(size: 8, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                    }
                    .padding(.horizontal)
                    
                    // Exercise Selector
                    VStack(alignment: .leading, spacing: 12) {
                        Text("SELECT SOURCE DATA")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                            .padding(.horizontal)
                        
                        GlassContainer {
                            Picker("Exercise", selection: $selectedExercise) {
                                Text("Select from Library").tag(Exercise?.none)
                                ForEach(exercises) { exercise in
                                    Text(exercise.name).tag(Exercise?.some(exercise))
                                }
                            }
                            .tint(.orange)
                        }
                        .padding(.horizontal)
                    }
                    
                    // Video Input Zone
                    ZStack {
                        RoundedRectangle(cornerRadius: 24)
                            .stroke(LinearGradient(colors: [.white.opacity(0.1), .clear], startPoint: .topLeading, endPoint: .bottomTrailing), lineWidth: 1)
                            .background(Color.white.opacity(0.02))
                            .frame(height: 250)
                        
                        if isAnalyzing {
                            VStack(spacing: 20) {
                                ProgressView()
                                    .tint(.orange)
                                    .scaleEffect(1.5)
                                Text("ANALYZING VECTORS...")
                                    .font(.system(size: 10, weight: .black, design: .monospaced))
                                    .foregroundColor(.orange)
                            }
                        } else if let exercise = selectedExercise {
                            VStack(spacing: 15) {
                                Image(systemName: exercise.videoData != nil ? "play.rectangle.fill" : "video.badge.plus")
                                    .font(.system(size: 44))
                                    .foregroundStyle(.orange)
                                    .cyberGlow(color: .orange, opacity: 0.5)
                                
                                Text(exercise.videoData != nil ? "VIDEO DATA READY" : "NO VIDEO FOUND")
                                    .font(.system(size: 12, weight: .black, design: .monospaced))
                                
                                Button(action: { triggerAnalysis() }) {
                                    Text("START BIOMECHANIC SCAN")
                                        .font(.system(size: 12, weight: .bold, design: .rounded))
                                        .padding(.horizontal, 25)
                                        .padding(.vertical, 12)
                                        .background(Color.gymnasticsOrange)
                                        .foregroundColor(.black)
                                        .cornerRadius(12)
                                }
                            }
                        } else {
                            VStack(spacing: 15) {
                                Image(systemName: "camera.viewfinder")
                                    .font(.system(size: 44))
                                    .foregroundStyle(.secondary)
                                Text("WÄHLE EINE ÜBUNG AUS DEINER BIBLIOTHEK")
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .foregroundColor(.secondary)
                            }
                        }
                    }
                    .padding(.horizontal)
                    
                    // Analysis Results
                    if let result = analysis {
                        VStack(alignment: .leading, spacing: 25) {
                            // Status Header
                            HStack {
                                Text("SCAN RESULT: \(result.formQuality.uppercased())")
                                    .font(.system(size: 14, weight: .black, design: .rounded))
                                    .foregroundColor(result.formQuality == "clean" ? .readyGreen : .warningOrange)
                                Spacer()
                                Image(systemName: result.formQuality == "clean" ? "checkmark.shield.fill" : "exclamationmark.shield.fill")
                                    .foregroundColor(result.formQuality == "clean" ? .readyGreen : .warningOrange)
                            }
                            .padding(.bottom, 10)
                            
                            // Deficits
                            VStack(alignment: .leading, spacing: 15) {
                                Text("DETECTED ANOMALIES").font(.system(size: 10, weight: .bold, design: .monospaced)).foregroundColor(.secondary)
                                ForEach(result.weeklinks, id: \.self) { link in
                                    HStack(spacing: 12) {
                                        Circle().fill(Color.red).frame(width: 6, height: 6)
                                        Text(link).font(.system(size: 13, weight: .medium))
                                    }
                                }
                            }
                            
                            // Solutions
                            VStack(alignment: .leading, spacing: 15) {
                                Text("NEURAL CORRECTIONS").font(.system(size: 10, weight: .bold, design: .monospaced)).foregroundColor(.secondary)
                                ForEach(result.corrections, id: \.self) { correction in
                                    HStack(spacing: 12) {
                                        Image(systemName: "lightbulb.fill").foregroundStyle(.orange).font(.system(size: 14))
                                        Text(correction).font(.system(size: 13, weight: .medium))
                                    }
                                }
                            }
                            
                            // Metrics Tags
                            HStack(spacing: 12) {
                                BioCheckTag(title: "PPT", active: result.pptStable)
                                BioCheckTag(title: "SCAPULA", active: result.scapulaProtraction)
                                BioCheckTag(title: "LUMBAR", active: result.pptStable)
                            }
                        }
                        .padding(25)
                        .background(Color.white.opacity(0.03))
                        .cornerRadius(24)
                        .overlay(RoundedRectangle(cornerRadius: 24).stroke(Color.white.opacity(0.05), lineWidth: 1))
                        .padding(.horizontal)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                    }
                    
                    Spacer(minLength: 50)
                }
                .padding(.top)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
    
    private func triggerAnalysis() {
        guard let exercise = selectedExercise else { return }
        
        withAnimation {
            isAnalyzing = true
            analysis = nil
        }
        
        // Mock processing time
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
            withAnimation {
                // Bestimme Skill-Typ basierend auf Name (Mock-Logik)
                let skill: SkillType = exercise.name.lowercased().contains("planche") ? .planche : .frontLever
                analysis = visionRAG.analyzeBiomechanics(for: skill, videoData: exercise.videoData)
                isAnalyzing = false
            }
        }
    }
}

struct BioCheckTag: View {
    let title: String
    let active: Bool
    var body: some View {
        HStack {
            Image(systemName: active ? "checkmark.circle.fill" : "xmark.circle.fill")
                .foregroundStyle(active ? .green : .red)
            Text(title).font(.caption).bold()
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(active ? Color.green.opacity(0.1) : Color.red.opacity(0.1))
        .cornerRadius(10)
    }
}
