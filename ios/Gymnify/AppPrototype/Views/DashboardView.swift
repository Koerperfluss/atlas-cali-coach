import SwiftUI
import SwiftData

struct DashboardView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \ZNSLog.date, order: .reverse) var znsLogs: [ZNSLog]
    
    // ATLAS Scientific Engine
    @EnvironmentObject var engine: ScientificEngine
    
    var latestReadiness: Int {
        if let lastLog = znsLogs.first {
            return Int(lastLog.readinessScore)
        }
        return 0
    }
    
    var body: some View {
        ZStack {
            // Background
            Color.darkBackground.edgesIgnoringSafeArea(.all)
            
            // Decorative background glow
            Circle()
                .fill(Color.gymnasticsOrange.opacity(0.05))
                .frame(width: 400, height: 400)
                .blur(radius: 100)
                .offset(x: -150, y: -300)
            
            ScrollView(showsIndicators: false) {
                VStack(spacing: 28) {
                    
                    // Header: Cyber Status
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("GYMNIFY // PRO")
                                .font(.system(size: 24, weight: .black, design: .rounded))
                                .tracking(2)
                                .foregroundColor(.white)
                            
                            HStack {
                                Circle().fill(latestReadiness > 0 ? Color.readyGreen : .secondary)
                                    .frame(width: 8, height: 8)
                                    .cyberGlow(color: .readyGreen, opacity: 0.8)
                                Text(latestReadiness > 0 ? "ENGINE SYSTEM ONLINE" : "SYSTEM UNCALIBRATED")
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .foregroundColor(latestReadiness > 0 ? .readyGreen : .secondary)
                            }
                        }
                        Spacer()
                        Image(systemName: "hexagon.fill")
                            .font(.title2)
                            .foregroundColor(.gymnasticsOrange)
                            .cyberGlow(color: .gymnasticsOrange, opacity: 0.6)
                    }
                    .padding(.horizontal)
                    .padding(.top, 20)
                    
                    if znsLogs.isEmpty {
                        // Empty State / Calibration Prompt
                        GlassContainer {
                            VStack(spacing: 20) {
                                Image(systemName: "bolt.shield.fill")
                                    .font(.system(size: 44))
                                    .foregroundColor(.gymnasticsOrange)
                                    .cyberGlow(color: .gymnasticsOrange, opacity: 0.5)
                                
                                Text("INITIAL CALIBRATION REQUIRED")
                                    .font(.system(size: 14, weight: .black, design: .rounded))
                                    .tracking(1)
                                
                                    .font(.system(size: 12))
                                    .multilineTextAlignment(.center)
                                    .foregroundColor(.secondary)
                                    .lineSpacing(4)
                                
                                Button(action: {
                                    print("ATLAS Coach coming soon")
                                }) {
                                    Text("START ZNS CHECK-IN")
                                        .font(.system(size: 14, weight: .bold, design: .rounded))
                                        .frame(maxWidth: .infinity)
                                        .padding()
                                        .background(Color.gymnasticsOrange)
                                        .foregroundColor(.black)
                                        .cornerRadius(12)
                                        .cyberGlow(color: .gymnasticsOrange, opacity: 0.4)
                                }
                            }
                        }
                        .padding(.horizontal)
                    }
                    
                    VStack(alignment: .leading, spacing: 12) {
                        Text("NEUROMUSCULAR TELEMETRY")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                            .padding(.horizontal)
                        
                        HStack(spacing: 12) {
                            MetricIndicator(title: "Readiness", value: latestReadiness == 0 ? "--" : "\(latestReadiness)%", color: latestReadiness > 80 ? .readyGreen : .warningOrange)
                            MetricIndicator(title: "SSC Phase", value: "GATE 1", color: .white)
                            
                        }
                        .padding(.horizontal)
                    }
                    
                    // Input: Weight Calibration
                    GlassContainer {
                        VStack(alignment: .leading, spacing: 16) {
                            HStack {
                                Text("BASELINE CALIBRATION")
                                    .font(.system(size: 12, weight: .black, design: .rounded))
                                    .tracking(1)
                                Spacer()
                                Text("\(String(format: "%.1f", engine.bodyWeight)) KG")
                                    .font(.system(size: 16, weight: .heavy, design: .monospaced))
                                    .foregroundColor(.gymnasticsOrange)
                            }
                            
                            Slider(value: $engine.bodyWeight, in: 60...120, step: 0.1)
                                .accentColor(.gymnasticsOrange)
                            
                            Text("Engine auto-recalibrates force vectors based on current mass.")
                                .font(.system(size: 9, weight: .medium, design: .monospaced))
                                .foregroundColor(.secondary)
                                .italic()
                        }
                    }
                    .padding(.horizontal)
                    
                    // Action Grid
                    VStack(alignment: .leading, spacing: 12) {
                        Text("MISSION CONTROL")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                            .padding(.horizontal)
                        
                        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 16) {
                            Button(action: {
                                print("ATLAS Coach coming soon")
                            }) {
                                ActionCard(icon: "brain.head.profile", title: "ATLAS Coach") {}
                            }
                            .buttonStyle(.plain)
                            
                            NavigationLink(destination: VisionAnalysisDashboard()) {
                                ActionCard(icon: "camera.viewfinder", title: "Vision Analysis") {}
                            }
                            .buttonStyle(.plain)
                            
                            NavigationLink(destination: GateTimerView()) {
                                ActionCard(icon: "timer", title: "5-5-5 Cluster") {}
                            }
                            .buttonStyle(.plain)
                            
                            NavigationLink(destination: PsoasCheckView()) {
                                ActionCard(icon: "chart.xyaxis.line", title: "Psoas Check") {}
                            }
                            .buttonStyle(.plain)
                        }
                        .padding(.horizontal)
                    }
                    
                    Spacer(minLength: 40)
                }
            }
        }
    }
}

#Preview {
    DashboardView()
}
