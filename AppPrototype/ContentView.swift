import SwiftUI

// MARK: - Models
struct Exercise: Identifiable {
    let id = UUID()
    let name: String
    let target: String
    var sets: [ExerciseSet]
}

struct ExerciseSet: Identifiable {
    let id = UUID()
    var weight: String?
    var reps: String?
    var holdTime: Double?
    var rpe: Int = 8
}

// MARK: - State Management
@Observable
class TrainingStore {
    var bodyWeight: Double = 92.0
    var frontLeverMax: Double = 2.0
    var plancheMax: Double = 1.0
    
    var sessions: [String] = ["Tag 1: Front Lever", "Tag 2: Planche"]
}

// MARK: - Main View
struct ContentView: View {
    @State private var store = TrainingStore()
    @State private var selectedTab = 0
    
    var body: some View {
        TabView(selection: $selectedTab) {
            DashboardView(store: store)
                .tabItem { Label("Dashboard", systemImage: "chart.bar.fill") }
                .tag(0)
            
            SessionsView(store: store)
                .tabItem { Label("Workouts", systemImage: "figure.strengthtraining.functional") }
                .tag(1)
            
            ATLASCoachView(store: store)
                .tabItem { Label("ATLAS Coach", systemImage: "cpu.fill") }
                .tag(2)
            
            UploadView()
                .tabItem { Label("Analyse", systemImage: "video.fill") }
                .tag(3)
            
            ScienceHubView()
                .tabItem { Label("Science", systemImage: "flask.fill") }
                .tag(4)
        }
        .tint(.orange)
        .preferredColorScheme(.dark)
    }
}

// MARK: - Subviews
struct DashboardView: View {
    let store: TrainingStore
    
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 25) {
                    HeaderView(title: "Willkommen, Sascha", subtitle: "Woche 2 - GTG Fokus")
                    
                    // Stats Grid
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 15) {
                        StatCard(title: "Gewicht", value: "\(store.bodyWeight) kg", subtitle: "Baseline", icon: "scalemass.fill")
                        StatCard(title: "Front Lever", value: "\(store.frontLeverMax)s", subtitle: "Full Hold", icon: "flame.fill", color: .orange)
                        StatCard(title: "Planche", value: "\(store.plancheMax)s", subtitle: "Straddle", icon: "bolt.fill", color: .purple)
                        StatCard(title: "Strength", value: "+45kg", subtitle: "Weighted Dips", icon: "dumbbell.fill", color: .blue)
                    }
                    
                    // Focus Section
                    VStack(alignment: .leading, spacing: 15) {
                        Text("Aktionen")
                            .font(.headline)
                        
                        HStack(spacing: 15) {
                            ActionButton(title: "GTG Log", icon: "lightning.fill", color: .orange)
                            ActionButton(title: "Start Session", icon: "play.fill", color: .green)
                        }
                        
                        HStack {
                            VStack(alignment: .leading) {
                                Text("CNS Aktivierung")
                                    .font(.subheadline).bold()
                                Text("Explosive Drills vor Skill-Tests")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Image(systemName: "cpu")
                                .font(.title2)
                                .foregroundStyle(.orange)
                        }
                        .padding()
                        .background(Color.white.opacity(0.05))
                        .cornerRadius(12)
                    }
                }
                .padding()
            }
            .background(Color(red: 0.05, green: 0.07, blue: 0.1).ignoresSafeArea())
            .navigationTitle("Cali Logbook")
        }
    }
}

struct ActionButton: View {
    let title: String
    let icon: String
    let color: Color
    
    var body: some View {
        Button(action: {}) {
            HStack {
                Image(systemName: icon)
                Text(title)
            }
            .frame(maxWidth: .infinity)
            .padding()
            .background(color.opacity(0.2))
            .foregroundStyle(color)
            .cornerRadius(10)
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(color.opacity(0.3), lineWidth: 1))
        }
    }
}

// Placeholder Views for the Prototype
struct SessionsView: View {
    let store: TrainingStore
    var body: some View {
        NavigationStack {
            List(store.sessions, id: \.self) { session in
                NavigationLink(destination: Text("\(session) Detail coming soon...")) {
                    HStack {
                        Image(systemName: session.contains("Front") ? "arrow.down.to.line" : "arrow.up.to.line")
                            .foregroundStyle(.orange)
                        Text(session)
                            .font(.headline)
                    }
                }
            }
            .navigationTitle("Sessions")
        }
    }
}

struct ScienceHubView: View {
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    ScienceCard(title: "RAMP Protocol", content: "Leicht -> Mobil -> Aktiv -> Explosiv. Optimiert das ZNS für maximale Haltezeiten.")
                    ScienceCard(title: "Post-Activation Potentiation", content: "Nutze plyometrische Bewegungen (z.B. explosive Push-ups) 5-10 Minuten vor deinem Skill-Test.")
                    ScienceCard(title: "Structural Balance", content: "Für jeden Vertical Pull (Front Lever) benötigst du Horizontal Push (Rows) Ausgleich.")
                }
                .padding()
            }
            .navigationTitle("Science Hub")
        }
    }
}

// Utility UI Components
struct HeaderView: View {
    let title: String
    let subtitle: String
    var body: some View {
        VStack(alignment: .leading) {
            Text(title).font(.largeTitle).bold()
            Text(subtitle).font(.headline).foregroundStyle(.orange)
        }
    }
}

struct StatCard: View {
    let title: String
    let value: String
    let subtitle: String
    let icon: String
    var color: Color = .blue
    
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Image(systemName: icon).foregroundStyle(color)
                Spacer()
                Text(title).font(.caption).foregroundStyle(.secondary)
            }
            Text(value).font(.title).bold()
            Text(subtitle).font(.caption2).foregroundStyle(.secondary)
        }
        .padding()
        .background(Color.white.opacity(0.05))
        .cornerRadius(15)
        .overlay(RoundedRectangle(cornerRadius: 15).stroke(Color.white.opacity(0.1), lineWidth: 1))
    }
}

struct ScienceCard: View {
    let title: String
    let content: String
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.headline).foregroundStyle(.orange)
            Text(content).font(.subheadline).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(Color.white.opacity(0.05))
        .cornerRadius(12)
    }
}
    }
}

