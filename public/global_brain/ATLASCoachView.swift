import SwiftUI
import SwiftData

struct ATLASCoachView: View {
    @Environment(\.modelContext) private var modelContext
    @EnvironmentObject var engine: ScientificEngine
    
    @State private var chatInput: String = ""
    @State private var messages: [ChatMessage] = [
        ChatMessage(text: "Bereit für dein Performance-Audit, Sascha? Ich habe dein Profil für progressive Belastung (RPE/RIR) kalibriert.", isUser: false)
    ]
    
    @State private var selectedTab: Int = 0 // 0: Agent, 1: Training, 2: Archive
    @State private var isTyping: Bool = false
    
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            
            VStack(spacing: 0) {
                // --- Header ---
                headerView
                
                // --- Tabs ---
                pickerView
                
                Divider().background(Color.white.opacity(0.1))
                
                // --- Content ---
                contentView
            }
        }
    }
    
    @ViewBuilder
    private var contentView: some View {
        ZStack {
            if selectedTab == 0 {
                agentTabView.transition(.move(edge: .leading))
            } else if selectedTab == 1 {
                trainingTabView.transition(.opacity)
            } else {
                archiveTabView.transition(.move(edge: .trailing))
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.8), value: selectedTab)
    }
    
    private var headerView: some View {
        VStack(spacing: 12) {
            HStack {
                Circle().fill(Color.gymnasticsOrange).frame(width: 6, height: 6)
                Text("ATLAS HUB").font(.system(size: 12, weight: .black, design: .rounded)).tracking(1.0).foregroundColor(.white)
                Spacer()
                Text("PROGRESSIVE COACHING").font(.system(size: 8, weight: .bold)).foregroundColor(.secondary)
            }
            .padding(.horizontal)
            
            HStack(spacing: 8) {
                PhysicsBadgeView(label: "INTENSITY", value: "7-8", unit: "RPE", icon: "bolt.fill", color: .gymnasticsOrange)
                PhysicsBadgeView(label: "CNS READY", value: "\(Int(engine.readinessScore * 10))%", unit: "OK", icon: "brain.fill", color: .blue)
                PhysicsBadgeView(label: "SSC PHASE", value: "3", unit: "WK", icon: "shield.fill", color: .green)
            }
            .padding(.horizontal)
        }
        .padding(.vertical, 12)
        .background(Color.white.opacity(0.02))
    }
    
    private var pickerView: some View {
        HStack(spacing: 30) {
            TabButton(title: "AGENT", icon: "brain.head.profile", isSelected: selectedTab == 0) { selectedTab = 0 }
            TabButton(title: "TRAINING", icon: "target", isSelected: selectedTab == 1) { selectedTab = 1 }
            TabButton(title: "ARCHIVE", icon: "archivebox", isSelected: selectedTab == 2) { selectedTab = 2 }
        }
        .padding(.vertical, 12)
    }
    
    private var agentTabView: some View {
        VStack(spacing: 0) {
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 20) {
                        ForEach(messages) { msg in
                            ChatBubble(message: msg)
                                .id(msg.id)
                        }
                        
                        if isTyping {
                            HStack {
                                TypingIndicator()
                                Spacer()
                            }
                            .padding(.leading)
                        }
                    }
                    .padding()
                }
                .onChange(of: messages.count) { (oldValue: Int, newValue: Int) in
                    if let lastId = messages.last?.id {
                        withAnimation { proxy.scrollTo(lastId, anchor: .bottom) }
                    }
                }
            }
            
            // Input Area
            HStack(spacing: 12) {
                TextField("Frag ATLAS...", text: $chatInput)
                    .padding()
                    .background(Color.white.opacity(0.05))
                    .cornerRadius(15)
                    .foregroundColor(.white)
                    .font(.system(size: 14, weight: .medium, design: .rounded))
                
                Button(action: sendMessage) {
                    Image(systemName: "paperplane.fill")
                        .foregroundColor(.black)
                        .padding(12)
                        .background(Color.gymnasticsOrange)
                        .clipShape(Circle())
                }
                .disabled(chatInput.isEmpty)
            }
            .padding()
            .background(Color.black)
        }
    }
    
    private var trainingTabView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Text("ACTIVE SESSION").font(.system(size: 10, weight: .black)).foregroundColor(.secondary).tracking(2)
                WorkoutRow(name: "FRONT LEVER NEGATIVES", detail: "5-5-5 SSC Mode", sets: "5 Sets")
                WorkoutRow(name: "STRADDLE PLANCHE HOLDS", detail: "Target Intensity: RPE 8", sets: "4 Sets")
                WorkoutRow(name: "DRAGON FLAGS", detail: "Core Integrity Check", sets: "3 Sets of 5s")
                Spacer(minLength: 50)
                Button(action: {}) {
                    Text("FINISH & SYNC WITH ATLAS").font(.system(size: 12, weight: .black)).foregroundColor(.black).frame(maxWidth: .infinity).padding().background(Color.white).cornerRadius(15)
                }
            }
            .padding()
        }
    }
    
    private var archiveTabView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("PROGRESSION GUIDE").font(.system(size: 10, weight: .black)).foregroundColor(.secondary).tracking(2)
                VStack(spacing: 1) {
                    ArchiveRow(name: "Full Front Lever", status: "ADVANCED")
                    ArchiveRow(name: "Straddle Front Lever", status: "INTERMEDIATE")
                    ArchiveRow(name: "Full Planche", status: "ELITE")
                    ArchiveRow(name: "Straddle Planche", status: "ADVANCED")
                }
                .background(Color.white.opacity(0.05))
                .cornerRadius(15)
                Text("Alle Belastungswerte basieren auf RPE.").font(.system(size: 10, weight: .medium)).foregroundColor(.secondary).padding().multilineTextAlignment(.center)
            }
            .padding()
        }
    }
    
    private func sendMessage() {
        let userMsg = ChatMessage(text: chatInput, isUser: true)
        messages.append(userMsg)
        let query = chatInput
        chatInput = ""
        isTyping = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            isTyping = false
            let response = KnowledgeBase.getFactResponse(for: query) ?? "Intensität kalibriert. RPE 8 empfohlen."
            messages.append(ChatMessage(text: response, isUser: false))
        }
    }
}

// MARK: - Components

struct PhysicsBadgeView: View {
    let label: String
    let value: String
    let unit: String
    let icon: String
    let color: Color
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 4) {
                Image(systemName: icon).font(.system(size: 10)).foregroundColor(color)
                Text(label).font(.system(size: 8, weight: .bold)).foregroundColor(.secondary)
            }
            HStack(alignment: .bottom, spacing: 2) {
                Text(value).font(.system(size: 16, weight: .black, design: .rounded)).foregroundColor(.white)
                Text(unit).font(.system(size: 8, weight: .bold)).foregroundColor(.secondary).padding(.bottom, 2)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading).padding(12).background(Color.white.opacity(0.05)).cornerRadius(15)
    }
}

struct TabButton: View {
    let title: String
    let icon: String
    let isSelected: Bool
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: icon).font(.system(size: 14))
                Text(title).font(.system(size: 8, weight: .black))
            }
            .foregroundColor(isSelected ? .gymnasticsOrange : .secondary)
        }
    }
}

struct WorkoutRow: View {
    let name: String
    let detail: String
    let sets: String
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                VStack(alignment: .leading) {
                    Text(name).font(.system(size: 14, weight: .black)).foregroundColor(.white)
                    Text(detail).font(.system(size: 10)).foregroundColor(.secondary)
                }
                Spacer()
                Image(systemName: "checkmark.circle.fill").foregroundColor(.green.opacity(0.5))
            }
            Text(sets).font(.system(size: 10, weight: .bold)).padding(.horizontal, 8).padding(.vertical, 4).background(Color.white.opacity(0.05)).foregroundColor(.gymnasticsOrange).cornerRadius(5)
        }
        .padding().background(Color.white.opacity(0.05)).cornerRadius(15)
    }
}

struct ArchiveRow: View {
    let name: String
    let status: String
    var body: some View {
        HStack {
            Text(name).font(.system(size: 12, weight: .medium))
            Spacer()
            Text(status).font(.system(size: 12, weight: .black)).foregroundColor(.gymnasticsOrange)
        }
        .padding().background(Color.black.opacity(0.2))
    }
}

struct TypingIndicator: View {
    @State private var dotScale: CGFloat = 1.0
    var body: some View {
        HStack(spacing: 4) {
            ForEach(0..<3) { i in
                Circle().fill(Color.secondary).frame(width: 4, height: 4).scaleEffect(dotScale)
                    .animation(Animation.easeInOut(duration: 0.6).repeatForever().delay(Double(i) * 0.2), value: dotScale)
            }
        }
        .padding(10).background(Color.white.opacity(0.05)).cornerRadius(15).onAppear { dotScale = 0.5 }
    }
}

struct RoundedCorner: Shape {
    var radius: CGFloat = .infinity
    var corners: UIRectCorner = .allCorners
    func path(in rect: CGRect) -> Path {
        let path = UIBezierPath(roundedRect: rect, byRoundingCorners: corners, cornerRadii: CGSize(width: radius, height: radius))
        return Path(path.cgPath)
    }
}
