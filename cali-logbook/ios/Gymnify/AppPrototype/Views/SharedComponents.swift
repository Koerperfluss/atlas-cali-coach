import SwiftUI

// MARK: - Premium Shared Header
struct HeaderView: View {
    let title: String
    let subtitle: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(title)
                .font(.system(size: 34, weight: .bold, design: .rounded))
                .foregroundStyle(.white)
            Text(subtitle)
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal)
    }
}

// MARK: - App Color System
// Colors are defined in Components.swift to avoid duplication

// MARK: - Daily Status Card
struct DailyStatusCard: View {
    @Binding var sleep: Double
    @Binding var weight: Double
    @Binding var readiness: Int
    var onConfirm: () -> Void
    
    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            Text("Elite Check-in (Dynamic Baseline)")
                .font(.headline)
                .foregroundStyle(.orange)
            
            VStack(spacing: 12) {
                HStack {
                    Image(systemName: "zzz")
                    Text("Schlaf: \(String(format: "%.1f", sleep))h")
                    Spacer()
                    Slider(value: $sleep, in: 4...10, step: 0.5)
                        .frame(width: 120)
                }
                
                HStack {
                    Image(systemName: "scalemass")
                    Text("Gewicht: \(String(format: "%.1f", weight))kg")
                    Spacer()
                    Stepper("", value: $weight, in: 85...100, step: 0.1)
                        .labelsHidden()
                }
                
                HStack {
                    Image(systemName: "bolt.fill")
                    Text("Readiness: \(readiness)/10")
                    Spacer()
                    Picker("", selection: $readiness) {
                        ForEach(1...10, id: \.self) { i in
                            Text("\(i)").tag(i)
                        }
                    }
                    .pickerStyle(.segmented)
                }
            }
            .padding()
            .background(Color.white.opacity(0.05))
            .cornerRadius(12)
            
            Button(action: onConfirm) {
                Text("Status Bestätigen")
                    .font(.headline)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color.orange)
                    .foregroundColor(.black)
                    .cornerRadius(12)
            }
        }
        .padding()
        .background(Color.white.opacity(0.03))
        .cornerRadius(20)
        .overlay(RoundedRectangle(cornerRadius: 20).stroke(Color.white.opacity(0.1), lineWidth: 1))
    }
}

// MARK: - Chat Bubble
struct ChatMessage: Identifiable {
    let id = UUID()
    let text: String
    let isUser: Bool
}

struct ChatBubble: View {
    let message: ChatMessage
    
    var body: some View {
        HStack {
            if message.isUser { Spacer() }
            
            Text(message.text)
                .padding()
                .background(message.isUser ? Color.orange.opacity(0.8) : Color.white.opacity(0.1))
                .foregroundColor(.white)
                .cornerRadius(15)
                .frame(maxWidth: 280, alignment: message.isUser ? .trailing : .leading)
            
            if !message.isUser { Spacer() }
        }
    }
}
