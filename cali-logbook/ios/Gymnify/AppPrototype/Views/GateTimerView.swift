import SwiftUI

struct GateTimerView: View {
    @EnvironmentObject var engine: ScientificEngine
    @State private var timeRemaining = 360 // Default 6 min based on 92kg validation
    @State private var isActive = false
    @State private var selectedGate = 1
    
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    
    var body: some View {
        ZStack {
            Color.darkBackground.ignoresSafeArea()
            
            // Background glow
            Circle()
                .fill(Color.gymnasticsOrange.opacity(0.03))
                .frame(width: 500, height: 500)
                .blur(radius: 100)
            
            VStack(spacing: 35) {
                VStack(spacing: 8) {
                    Text("5-5-5 CLUSTER TELEMETRY")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .tracking(3)
                        .foregroundStyle(.orange)
                    
                    Text("PHASE: NEURONAL RECOVERY")
                        .font(.system(size: 8, weight: .bold, design: .monospaced))
                        .foregroundColor(.secondary)
                }
                
                // Gate Selector
                HStack(spacing: 15) {
                    GateButton(number: 1, current: selectedGate) { selectedGate = 1; resetTimer() }
                    GateButton(number: 2, current: selectedGate) { selectedGate = 2; resetTimer() }
                    GateButton(number: 3, current: selectedGate) { selectedGate = 3; resetTimer() }
                }
                .padding(.horizontal)
                
                // Main Timer Display
                ZStack {
                    // Outer Ring
                    Circle()
                        .stroke(Color.white.opacity(0.05), lineWidth: 2)
                        .frame(width: 280, height: 280)
                    
                    // Progress Track
                    Circle()
                        .stroke(Color.white.opacity(0.02), lineWidth: 15)
                        .frame(width: 240, height: 240)
                    
                    // Glowing Progress
                    Circle()
                        .trim(from: 0, to: CGFloat(timeRemaining) / (selectedGate == 3 ? 420.0 : 360.0))
                        .stroke(
                            LinearGradient(colors: [.gymnasticsOrange, .orange.opacity(0.5)], startPoint: .top, endPoint: .bottom),
                            style: StrokeStyle(lineWidth: 15, lineCap: .round)
                        )
                        .frame(width: 240, height: 240)
                        .rotationEffect(.degrees(-90))
                        .cyberGlow(color: .gymnasticsOrange, opacity: 0.4)
                        .animation(.linear, value: timeRemaining)
                    
                    VStack(spacing: -5) {
                        Text(formatTime(timeRemaining))
                            .font(.system(size: 72, weight: .black, design: .monospaced))
                            .cyberGlow(color: .white, opacity: 0.2)
                        
                        Text("SECONDS REMAINING")
                            .font(.system(size: 8, weight: .black, design: .monospaced))
                            .foregroundColor(.secondary)
                            .tracking(1)
                    }
                }
                
                // Controls
                HStack(spacing: 30) {
                    Button(action: { resetTimer() }) {
                        Image(systemName: "arrow.counterclockwise")
                            .font(.system(size: 20, weight: .bold))
                            .foregroundColor(.white)
                            .padding(20)
                            .background(Circle().fill(Color.white.opacity(0.05)))
                            .overlay(Circle().stroke(Color.white.opacity(0.1), lineWidth: 1))
                    }
                    
                    Button(action: { isActive.toggle() }) {
                        ZStack {
                            Circle()
                                .fill(isActive ? Color.clear : Color.gymnasticsOrange)
                                .frame(width: 90, height: 90)
                                .cyberGlow(color: .gymnasticsOrange, opacity: isActive ? 0 : 0.5)
                            
                            Circle()
                                .stroke(Color.gymnasticsOrange, lineWidth: 2)
                                .frame(width: 90, height: 90)
                            
                            Image(systemName: isActive ? "pause.fill" : "play.fill")
                                .font(.system(size: 32))
                                .foregroundColor(isActive ? .gymnasticsOrange : .black)
                        }
                    }
                    
                    Button(action: { timeRemaining = max(0, timeRemaining - 30) }) {
                        Text("-30S")
                            .font(.system(size: 14, weight: .black, design: .monospaced))
                            .foregroundColor(.white)
                            .padding(20)
                            .background(Circle().fill(Color.white.opacity(0.05)))
                            .overlay(Circle().stroke(Color.white.opacity(0.1), lineWidth: 1))
                    }
                }
                
                // Diagnostic Info
                GlassContainer {
                    HStack(spacing: 20) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("ENGINE STATUS")
                                .font(.system(size: 8, weight: .black, design: .monospaced))
                                .foregroundColor(.secondary)
                            Text("ZNS-PROTECTION: ACTIVE")
                                .font(.system(size: 10, weight: .bold))
                                .foregroundColor(.readyGreen)
                        }
                        Spacer()
                        VStack(alignment: .trailing, spacing: 4) {
                            Text("RECOMMENDED REST")
                                .font(.system(size: 8, weight: .black, design: .monospaced))
                                .foregroundColor(.secondary)
                            Text("\(selectedGate == 3 ? "7:00" : "6:00") MIN")
                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                .foregroundColor(.white)
                        }
                    }
                }
                .padding(.horizontal)
                
                Spacer()
            }
            .padding(.top)
        }
        .onReceive(timer) { _ in
            if isActive && timeRemaining > 0 {
                timeRemaining -= 1
            } else if timeRemaining == 0 {
                isActive = false
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
    
    private func formatTime(_ seconds: Int) -> String {
        let mins = seconds / 60
        let secs = seconds % 60
        return String(format: "%d:%02d", mins, secs)
    }
    
    private func resetTimer() {
        isActive = false
        timeRemaining = selectedGate == 3 ? 420 : 360
    }
}

struct GateButton: View {
    let number: Int
    let current: Int
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            Text("GATE \(number)")
                .font(.system(size: 12, weight: .bold))
                .padding(.horizontal, 15)
                .padding(.vertical, 8)
                .background(current == number ? Color.gymnasticsOrange : Color.white.opacity(0.1))
                .foregroundColor(current == number ? .black : .white)
                .cornerRadius(10)
        }
    }
}
