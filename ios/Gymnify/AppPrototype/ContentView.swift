import SwiftUI
import OSLog

private let logger = Logger(subsystem: "com.saschalagler.Gymnify", category: "ViewLifecycle")

struct ContentView: View {
    // Shared Services injected from the App level
    @EnvironmentObject var engine: ScientificEngine
    @EnvironmentObject var visionRAG: VisionRAGService
    
    // Observable Services
    @Environment(PeriodizationManager.self) private var periodization
    @Environment(AtlasCoachManager.self) private var coach
    
    init() {
        logger.log("ContentView.init() started")
    }
    
    var body: some View {
        TabView {
            // Tab 1: Dashboard (Status)
            NavigationStack {
                DashboardView()
            }
            .tabItem {
                Label("Status", systemImage: "chart.bar.fill")
            }
            

            // Tab 3: Logbuch (History)
            NavigationStack {
                WorkoutTrackerView()
            }
            .tabItem {
                Label("Logbuch", systemImage: "book.fill")
            }
            
            // Tab 4: Bibliothek (Exercises)
            NavigationStack {
                ExerciseLibraryView()
            }
            .tabItem {
                Label("Bibliothek", systemImage: "dumbbell.fill")
            }
            
            // Tab 5: Vision Agent (AR Analysis)
            NavigationStack {
                VisionAnalysisDashboard()
            }
            .tabItem {
                Label("Vision", systemImage: "eye.fill")
            }
            
        }
        .onAppear {
            logger.log("ContentView TabView appeared")
        }
        .preferredColorScheme(.dark)
        .tint(Color.gymnasticsOrange)
    }
}

#Preview {
    ContentView()
        .environmentObject(ScientificEngine.shared)
        .environmentObject(VisionRAGService.shared)
        .environment(PeriodizationManager())
        .environment(AtlasCoachManager(engine: .shared, periodization: PeriodizationManager()))
}
