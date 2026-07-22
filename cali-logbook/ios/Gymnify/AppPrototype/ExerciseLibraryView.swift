import SwiftUI
import SwiftData
import PhotosUI
import AVKit

struct ExerciseLibraryView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Exercise.name) var exercises: [Exercise]
    
    @State private var showingAddExercise = false
    @State private var searchText = ""
    
    var filteredExercises: [Exercise] {
        if searchText.isEmpty {
            return exercises
        } else {
            return exercises.filter { $0.name.localizedCaseInsensitiveContains(searchText) }
        }
    }
    
    var body: some View {
        ZStack {
            Color.darkBackground.ignoresSafeArea()
            
            VStack(spacing: 0) {
                // Header
                VStack(alignment: .leading, spacing: 8) {
                    Text("ARCHIVE TELEMETRY")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .tracking(3)
                        .foregroundStyle(.orange)
                    
                    Text("SYSTEM: KINETIC LIBRARY")
                        .font(.system(size: 8, weight: .bold, design: .monospaced))
                        .foregroundColor(.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding()
                
                // Search Bar
                HStack {
                    Image(systemName: "magnifyingglass")
                        .foregroundColor(.secondary)
                    TextField("Search Archive...", text: $searchText)
                        .textFieldStyle(.plain)
                        .font(.system(size: 14, design: .monospaced))
                }
                .padding()
                .background(Color.white.opacity(0.05))
                .cornerRadius(12)
                .padding(.horizontal)
                .padding(.bottom)
                
                if filteredExercises.isEmpty {
                    VStack(spacing: 20) {
                        Spacer()
                        Image(systemName: "tray.fill")
                            .font(.system(size: 40))
                            .foregroundColor(.secondary)
                        Text("ARCHIVE EMPTY")
                            .font(.system(size: 12, weight: .black, design: .monospaced))
                            .foregroundColor(.secondary)
                        Button(action: { showingAddExercise = true }) {
                            Text("INITIALIZE DATA")
                                .font(.system(size: 12, weight: .bold, design: .rounded))
                                .padding(.horizontal, 25)
                                .padding(.vertical, 12)
                                .background(Color.gymnasticsOrange)
                                .foregroundColor(.black)
                                .cornerRadius(12)
                        }
                        Spacer()
                    }
                } else {
                    ScrollView {
                        LazyVStack(spacing: 12) {
                            ForEach(filteredExercises) { exercise in
                                NavigationLink(destination: ExerciseDetailView(exercise: exercise)) {
                                    HStack(spacing: 15) {
                                        if let data = exercise.photoData, let uiImage = UIImage(data: data) {
                                            Image(uiImage: uiImage)
                                                .resizable()
                                                .scaledToFill()
                                                .frame(width: 60, height: 60)
                                                .clipShape(RoundedRectangle(cornerRadius: 12))
                                        } else {
                                            RoundedRectangle(cornerRadius: 12)
                                                .fill(Color.white.opacity(0.05))
                                                .frame(width: 60, height: 60)
                                                .overlay {
                                                    Image(systemName: "dumbbell.fill")
                                                        .foregroundColor(.orange.opacity(0.5))
                                                }
                                        }
                                        
                                        VStack(alignment: .leading, spacing: 4) {
                                            Text(exercise.name.uppercased())
                                                .font(.system(size: 14, weight: .black, design: .rounded))
                                                .foregroundColor(.white)
                                            
                                            HStack {
                                                Text(exercise.category.uppercased())
                                                    .font(.system(size: 9, weight: .bold, design: .monospaced))
                                                    .foregroundColor(.orange)
                                                
                                                if exercise.videoData != nil {
                                                    Image(systemName: "video.fill")
                                                        .font(.system(size: 8))
                                                        .foregroundColor(.readyGreen)
                                                }
                                            }
                                        }
                                        Spacer()
                                        Image(systemName: "chevron.right")
                                            .font(.system(size: 12, weight: .bold))
                                            .foregroundColor(.secondary)
                                    }
                                    .padding()
                                    .background(Color.white.opacity(0.03))
                                    .cornerRadius(16)
                                    .overlay(RoundedRectangle(cornerRadius: 16).stroke(Color.white.opacity(0.05), lineWidth: 1))
                                }
                                .buttonStyle(.plain)
                            }
                            .onDelete(perform: deleteExercises)
                        }
                        .padding(.horizontal)
                    }
                }
            }
        }
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button(action: { showingAddExercise = true }) {
                    Image(systemName: "plus.hexagon.fill")
                        .foregroundColor(.gymnasticsOrange)
                        .cyberGlow(color: .orange, opacity: 0.5)
                }
            }
        }
        .sheet(isPresented: $showingAddExercise) {
            ExerciseCreationView()
        }
    }
    
    private func deleteExercises(offsets: IndexSet) {
        withAnimation {
            for index in offsets {
                modelContext.delete(filteredExercises[index])
            }
        }
    }
}

// MARK: - Exercise Creation View
struct ExerciseCreationView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    
    @State private var name = ""
    @State private var category = "Chest"
    @State private var selectedItem: PhotosPickerItem?
    @State private var selectedVideoItem: PhotosPickerItem?
    @State private var selectedPhotoData: Data?
    @State private var selectedVideoData: Data?
    @State private var instructions: String = ""
    @State private var isGeneratingAI = false
    
    let categories = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"]
    
    var body: some View {
        NavigationStack {
            ZStack {
                Color.darkBackground.ignoresSafeArea()
                
                Form {
                    Section(header: Text("BASIC IDENTIFICATION").font(.system(size: 10, weight: .bold, design: .monospaced))) {
                        TextField("Exercise Name (e.g. FULL PLANCHE)", text: $name)
                        Picker("Category", selection: $category) {
                            ForEach(categories, id: \.self) { cat in
                                Text(cat).tag(cat)
                            }
                        }
                    }
                    .listRowBackground(Color.white.opacity(0.05))
                    
                    Section(header: Text("MEDIA UPLOAD").font(.system(size: 10, weight: .bold, design: .monospaced))) {
                        PhotosPicker(selection: $selectedItem, matching: .images) {
                            Label(selectedPhotoData == nil ? "Upload Reference Photo" : "Photo Selected", systemImage: "photo.fill")
                        }
                        .onChange(of: selectedItem) { _, newItem in
                            Task {
                                if let data = try? await newItem?.loadTransferable(type: Data.self) {
                                    selectedPhotoData = data
                                }
                            }
                        }
                        
                        PhotosPicker(selection: $selectedVideoItem, matching: .videos) {
                            Label(selectedVideoData == nil ? "Upload Technique Video" : "Video Ready", systemImage: "video.fill")
                        }
                        .onChange(of: selectedVideoItem) { _, newItem in
                            Task {
                                if let data = try? await newItem?.loadTransferable(type: Data.self) {
                                    selectedVideoData = data
                                }
                            }
                        }
                    }
                    .listRowBackground(Color.white.opacity(0.05))
                    
                    Section(header: Text("BIOMECHANIC INSTRUCTIONS").font(.system(size: 10, weight: .bold, design: .monospaced))) {
                        TextEditor(text: $instructions)
                            .frame(minHeight: 100)
                        
                        Button(action: { generateAIInstructions() }) {
                            HStack {
                                if isGeneratingAI {
                                    ProgressView().tint(.orange).padding(.trailing, 5)
                                }
                                Label("Generate with ATLAS AI", systemImage: "sparkles")
                                    .fontWeight(.bold)
                            }
                        }
                        .foregroundColor(.orange)
                    }
                    .listRowBackground(Color.white.opacity(0.05))
                }
                .scrollContentBackground(.hidden)
            }
            .navigationTitle("NEW ENTRY")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("ABORT") { dismiss() }.foregroundColor(.secondary)
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("SAVE DATA") {
                        saveExercise()
                    }
                    .disabled(name.isEmpty)
                    .foregroundColor(.orange)
                }
            }
        }
    }
    
    private func saveExercise() {
        let newExercise = Exercise(name: name, category: category)
        newExercise.photoData = selectedPhotoData
        newExercise.videoData = selectedVideoData
        newExercise.instructions = instructions
        modelContext.insert(newExercise)
        dismiss()
    }
    
    private func generateAIInstructions() {
        isGeneratingAI = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            isGeneratingAI = false
        }
    }
}

// MARK: - Exercise Detail View
struct ExerciseDetailView: View {
    let exercise: Exercise
    @State private var player: AVPlayer?
    
    var body: some View {
        ZStack {
            Color.darkBackground.ignoresSafeArea()
            
            ScrollView {
                VStack(alignment: .leading, spacing: 25) {
                    // Media Header
                    if let videoData = exercise.videoData {
                        VideoPlayer(player: player)
                            .frame(height: 250)
                            .cornerRadius(20)
                            .onAppear {
                                setupPlayer(with: videoData)
                            }
                    } else if let photoData = exercise.photoData, let uiImage = UIImage(data: photoData) {
                        Image(uiImage: uiImage)
                            .resizable()
                            .scaledToFill()
                            .frame(height: 250)
                            .clipped()
                            .cornerRadius(20)
                    }
                    
                    VStack(alignment: .leading, spacing: 10) {
                        Text(exercise.name.uppercased())
                            .font(.system(size: 28, weight: .black, design: .rounded))
                            .foregroundColor(.white)
                        
                        Text(exercise.category.uppercased())
                            .font(.system(size: 12, weight: .bold, design: .monospaced))
                            .foregroundColor(.orange)
                    }
                    .padding(.horizontal)
                    
                    // Instructions
                    GlassContainer {
                        VStack(alignment: .leading, spacing: 15) {
                            Label("BIOMECHANIC GUIDE", systemImage: "brain.head.profile")
                                .font(.system(size: 10, weight: .black, design: .monospaced))
                                .foregroundColor(.secondary)
                            
                            Text(exercise.instructions ?? "Keine biomechanischen Daten hinterlegt. Nutze ATLAS AI, um Korrekturen zu generieren.")
                                .font(.system(size: 14, weight: .medium))
                                .lineSpacing(6)
                        }
                    }
                    .padding(.horizontal)
                    
                    Spacer(minLength: 50)
                }
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
    
    private func setupPlayer(with videoData: Data) {
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("mp4")
        do {
            try videoData.write(to: tempURL)
            self.player = AVPlayer(url: tempURL)
        } catch {
            print("Failed to write video data to temp file: \(error)")
        }
    }
}
