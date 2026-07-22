import SwiftUI

struct PsoasCheckView: View {
    @EnvironmentObject var engine: ScientificEngine
    
    var body: some View {
        ZStack {
            Color.darkBackground.ignoresSafeArea()
            
            // Background glow
            Circle()
                .fill(engine.detectPsoasOverload() ? Color.red.opacity(0.05) : Color.readyGreen.opacity(0.03))
                .frame(width: 500, height: 500)
                .blur(radius: 100)
            
            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 30) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("DIAGNOSTIC TELEMETRY")
                            .font(.system(size: 10, weight: .black, design: .monospaced))
                            .tracking(3)
                            .foregroundStyle(.orange)
                        
                        Text("SYSTEM: ILIOPSOAS STRESS ANALYSIS")
                            .font(.system(size: 8, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                    }
                    .padding(.horizontal)
                    
                    // Diagnostic Status
                    GlassContainer {
                        VStack(spacing: 25) {
                            ZStack {
                                Circle()
                                    .stroke(engine.detectPsoasOverload() ? Color.red.opacity(0.2) : Color.readyGreen.opacity(0.2), lineWidth: 2)
                                    .frame(width: 100, height: 100)
                                
                                Image(systemName: engine.detectPsoasOverload() ? "exclamationmark.shield.fill" : "checkmark.shield.fill")
                                    .font(.system(size: 40))
                                    .foregroundStyle(engine.detectPsoasOverload() ? .red : .readyGreen)
                                    .cyberGlow(color: engine.detectPsoasOverload() ? .red : .readyGreen, opacity: 0.6)
                            }
                            
                            VStack(spacing: 10) {
                                Text(engine.detectPsoasOverload() ? "OVERLOAD DETECTED" : "NORMAL STATUS")
                                    .font(.system(size: 18, weight: .black, design: .rounded))
                                    .tracking(1)
                                    .foregroundColor(engine.detectPsoasOverload() ? .red : .readyGreen)
                                
                                Text(engine.detectPsoasOverload() ? "Critical Psoas Fatigue. Vision AI detected kinetic breakdown in lumbar stability." : "Kinetic chain integrity verified. No significant Psoas-Stress detected.")
                                    .font(.system(size: 12))
                                    .multilineTextAlignment(.center)
                                    .foregroundColor(.secondary)
                                    .lineSpacing(4)
                            }
                        }
                        .frame(maxWidth: .infinity)
                    }
                    .padding(.horizontal)
                    
                    // Metrics Breakdown
                    VStack(alignment: .leading, spacing: 15) {
                        Text("SENSOR DATA")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                            .padding(.horizontal)
                        
                        DiagnosticRow(title: "SORENESS SCORE", value: "\(engine.sorenessLevel)/10", status: engine.sorenessLevel >= 8 ? .bad : .good)
                        DiagnosticRow(title: "FORM INTEGRITY", value: engine.formQuality.uppercased(), status: engine.formQuality == "clean" ? .good : .bad)
                        DiagnosticRow(title: "PPT VETO STATUS", value: engine.hasPPTLoss ? "STABLE" : "LEAKING", status: engine.hasPPTLoss ? .good : .bad)
                    }
                    
                    // ATLAS Recommendation
                    VStack(alignment: .leading, spacing: 12) {
                        Text("ATLAS CORE RECOMMENDATION")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundColor(.secondary)
                            .padding(.horizontal)
                        
                        GlassContainer {
                            HStack(spacing: 15) {
                                Image(systemName: "brain.head.profile")
                                    .font(.title2)
                                    .foregroundColor(.gymnasticsOrange)
                                
                                Text(engine.detectPsoasOverload() ? "MANDATORY DELOAD: Skip isometrics. Perform active gluteal recruitment and passive psoas release." : "Nominal load recommended. Focus on scapular protraction during planche leans.")
                                    .font(.system(size: 12, weight: .medium))
                                    .foregroundColor(.white)
                            }
                        }
                        .padding(.horizontal)
                    }
                    
                    Spacer(minLength: 40)
                }
                .padding(.top)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
}

enum StatusLevel {
    case good, bad
}

struct DiagnosticRow: View {
    let title: String
    let value: String
    let status: StatusLevel
    
    var body: some View {
        HStack {
            Text(title)
                .font(.system(size: 10, weight: .bold, design: .monospaced))
                .foregroundColor(.secondary)
            Spacer()
            Text(value)
                .font(.system(size: 12, weight: .black, design: .monospaced))
                .foregroundColor(status == .good ? .readyGreen : .red)
                .cyberGlow(color: status == .good ? .readyGreen : .red, opacity: 0.3)
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(Color.white.opacity(0.03))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 12)
                .stroke(Color.white.opacity(0.05), lineWidth: 1)
        )
        .padding(.horizontal)
    }
}
