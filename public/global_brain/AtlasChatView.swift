import SwiftUI
import SwiftData

struct AtlasChatView: View {
    @State private var messages: [ChatMessage] = [
        ChatMessage(role: .assistant, content: "Hallo Sascha. Dein ZNS-Level liegt aktuell bei 0.82 (Bereitschaft hoch). Wie verlief dein letztes 5-5-5 Training?")
    ]
    @State private var input: String = ""
    @ObservedObject var engine = UnifiedEngine.shared
    
    var body: some View {
        VStack(spacing: 0) {
            // MARK: - Strategy Header
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("ATLAS AI COACH")
                        .font(.caption.bold())
                        .foregroundColor(.orange)
                    Spacer()
                    ZNSIndicator(level: engine.currentZNSLevel)
                }
                Text("Strategie: Heavyweight Performance V10")
                    .font(.system(size: 10))
                    .foregroundColor(.zinc)
            }
            .padding()
            .background(Color.black)
            
            // MARK: - Chat History
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 16) {
                        ForEach(messages) { message in
                            ChatBubble(message: message)
                        }
                    }
                    .padding()
                }
            }
            
            // MARK: - Quick Actions
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    QuickActionButton(label: "Mesozyklus-Check", icon: "calendar")
                    QuickActionButton(label: "Psoas-Status loggen", icon: "pills")
                    QuickActionButton(label: "Cardio-Sync", icon: "bolt.heart")
                    QuickActionButton(label: "Studien-Recall", icon: "doc.text")
                }
                .padding()
            }
            .background(Color.zinc.opacity(0.1))
            
            // MARK: - Input Field
            HStack {
                TextField("Frag ATLAS...", text: $input)
                    .padding()
                    .background(Color.zinc.opacity(0.2))
                    .cornerRadius(12)
                    .foregroundColor(.white)
                
                Button(action: sendMessage) {
                    Image(systemName: "paperplane.fill")
                        .foregroundColor(.orange)
                        .padding()
                }
            }
            .padding()
            .background(Color.black)
        }
        .background(Color.black.ignoresSafeArea())
        .navigationTitle("Atlas Chat")
        .preferredColorScheme(.dark)
    }
    
    private func sendMessage() {
        guard !input.isEmpty else { return }
        messages.append(ChatMessage(role: .user, content: input))
        let userQuery = input
        input = ""
        
        // Simulate AI Response
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            let response = generateResponse(for: userQuery)
            messages.append(ChatMessage(role: .assistant, content: response))
        }
    }
    
    private func generateResponse(for query: String) -> String {
        if query.lowercased().contains("psoas") {
            return "Basierend auf der Clinical-Reasoning-Logik: Reduziere heute die Hebelwirkung. Mach 5-5-5 Negatives nur mit Double Light Band und Fokus auf PPT."
        } else if query.lowercased().contains("cardio") {
            return "Heute ist LISS (Zone 2) empfohlen. 40 min Radfahren, um den mTOR-Pfad nicht zu stören."
        }
        return "Verstanden. Ich analysiere die biomechanischen Daten deines letzten Videos..."
    }
}

// MARK: - Supporting Views

struct ChatMessage: Identifiable {
    let id = UUID()
    enum Role { case user, assistant }
    let role: Role
    let content: String
}

struct ChatBubble: View {
    let message: ChatMessage
    
    var body: some View {
        HStack {
            if message.role == .user { Spacer() }
            
            Text(message.content)
                .font(.subheadline)
                .padding()
                .background(message.role == .user ? Color.orange : Color.zinc.opacity(0.3))
                .foregroundColor(message.role == .user ? .black : .white)
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(message.role == .user ? Color.clear : Color.orange.opacity(0.3), lineWidth: 1)
                )
            
            if message.role == .assistant { Spacer() }
        }
    }
}

struct QuickActionButton: View {
    let label: String
    let icon: String
    
    var body: some View {
        Button(action: {}) {
            HStack {
                Image(systemName: icon)
                Text(label)
            }
            .font(.caption.bold())
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(Color.zinc.opacity(0.3))
            .foregroundColor(.white)
            .cornerRadius(10)
        }
    }
}

struct ZNSIndicator: View {
    let level: Double
    
    var body: some View {
        HStack(spacing: 4) {
            Circle()
                .fill(level > 0.7 ? Color.emerald : (level > 0.4 ? Color.orange : .red))
                .frame(width: 8, height: 8)
            Text("ZNS: \(Int(level * 100))%")
                .font(.system(size: 10, weight: .bold))
                .foregroundColor(.zinc)
        }
    }
}

#Preview {
    AtlasChatView()
}
