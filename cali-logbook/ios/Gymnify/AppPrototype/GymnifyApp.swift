import SwiftUI

@main
struct GymnifyApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color.black.ignoresSafeArea()
                VStack(spacing: 20) {
                    Image(systemName: "bolt.shield.fill")
                        .font(.system(size: 60))
                        .foregroundColor(.orange)
                    Text("ATLAS BYPASS ACTIVE")
                        .font(.headline.monospaced())
                        .foregroundColor(.white)
                    Text("Wenn du das siehst, ist die UI okay.")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
        }
    }
}
