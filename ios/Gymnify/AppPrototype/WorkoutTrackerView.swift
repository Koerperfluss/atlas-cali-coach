import SwiftUI
import SwiftData

struct WorkoutTrackerView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \WorkoutLog.date, order: .reverse) private var workoutLogs: [WorkoutLog]
    @Query(sort: \Exercise.name) private var exercises: [Exercise]
    
    @State private var showingAddWorkout = false
    
    var body: some View {
        NavigationStack {
            List {
                ForEach(workoutLogs) { log in
                    NavigationLink(destination: WorkoutDetailView(log: log)) {
                        VStack(alignment: .leading) {
                            Text(log.date.formatted(date: .abbreviated, time: .shortened))
                                .font(.headline)
                            if let exercise = log.exercise {
                                Text(exercise.name)
                                    .font(.subheadline)
                                    .foregroundColor(.secondary)
                            }
                            Text("\(log.sets.count) Sets")
                                .font(.caption)
                                .foregroundStyle(.tertiary)
                        }
                    }
                }
                .onDelete(perform: deleteWorkouts)
            }
            .navigationTitle("Workout History")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(action: { showingAddWorkout = true }) {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(isPresented: $showingAddWorkout) {
                AddWorkoutView(exercises: exercises)
            }
            .overlay {
                if workoutLogs.isEmpty {
                    ContentUnavailableView("No Workouts", systemImage: "figure.run", description: Text("Start tracking your workouts to see them here."))
                }
            }
        }
    }
    
    private func deleteWorkouts(offsets: IndexSet) {
        withAnimation {
            for index in offsets {
                modelContext.delete(workoutLogs[index])
            }
        }
    }
}

// MARK: - Add Workout View
struct AddWorkoutView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    
    var exercises: [Exercise]
    @State private var selectedExercise: Exercise?
    @State private var sets: [(reps: Int, weight: Double, time: Int)] = []
    
    // Draft set state
    @State private var draftReps = 10
    @State private var draftWeight = 20.0
    @State private var draftTime = 0
    
    var body: some View {
        NavigationStack {
            Form {
                Section(header: Text("Select Exercise")) {
                    Picker("Exercise", selection: $selectedExercise) {
                        Text("None Selected").tag(Exercise?.none)
                        ForEach(exercises) { exercise in
                            Text(exercise.name).tag(Exercise?.some(exercise))
                        }
                    }
                }
                
                Section(header: Text("Add Set")) {
                    if let logic = ScientificEngine.shared.activeAppLogic, let exercise = selectedExercise {
                        if let cluster = logic.clusterTimer, cluster.active, cluster.targetExerciseIds.contains(where: { exercise.name.lowercased().contains($0.lowercased()) }) {
                            Text("Bio-Hack Logic: \(cluster.durationSeconds)s Cluster Pause Active!")
                                .font(.caption)
                                .foregroundColor(.purple)
                                .padding(.bottom, 2)
                        }
                        if let modifier = logic.leverageModifier, modifier.targetExerciseIds.contains(where: { exercise.name.lowercased().contains($0.lowercased()) }) {
                            Text("HFM Modulator: If \(modifier.triggerCondition) -> \(modifier.action)")
                                .font(.caption)
                                .foregroundColor(.orange)
                                .padding(.bottom, 2)
                        }
                    }
                    
                    Stepper("Reps: \(draftReps)", value: $draftReps, in: 1...100)
                    HStack {
                        Text("Weight (kg):")
                        TextField("Weight", value: $draftWeight, format: .number)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                    }
                    Stepper("Time (s): \(draftTime)", value: $draftTime, in: 0...600, step: 15)
                    
                    Button("Add Set to Log") {
                        sets.append((reps: draftReps, weight: draftWeight, time: draftTime))
                        // Keep draft the same to make logging subsequent sets easier
                    }
                    .disabled(selectedExercise == nil)
                }
                
                if !sets.isEmpty {
                    Section(header: Text("Current Tracked Sets")) {
                        ForEach(Array(sets.enumerated()), id: \.offset) { index, set in
                            HStack {
                                Text("Set \(index + 1)")
                                    .fontWeight(.bold)
                                Spacer()
                                Text("\(set.reps) reps")
                                Text("\(set.weight, specifier: "%.1f") kg")
                                if set.time > 0 {
                                    Text("\(set.time)s")
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("New Workout Log")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Save All") {
                        saveWorkoutLog()
                    }
                    .disabled(selectedExercise == nil || sets.isEmpty)
                }
            }
        }
    }
    
    private func saveWorkoutLog() {
        let newLog = WorkoutLog(date: Date(), exercise: selectedExercise)
        
        for setData in sets {
            let exerciseSet = ExerciseSet(reps: setData.reps, weight: setData.weight, timeInSeconds: setData.time)
            modelContext.insert(exerciseSet)
            newLog.sets.append(exerciseSet)
            exerciseSet.workoutLog = newLog
        }
        
        modelContext.insert(newLog)
        dismiss()
    }
}

// MARK: - Workout Detail View
struct WorkoutDetailView: View {
    let log: WorkoutLog
    
    var body: some View {
        List {
            Section(header: Text("Details")) {
                HStack {
                    Text("Date")
                    Spacer()
                    Text(log.date.formatted(date: .long, time: .shortened))
                        .foregroundColor(.secondary)
                }
                
                if let exercise = log.exercise {
                    HStack {
                        Text("Exercise")
                        Spacer()
                        Text(exercise.name)
                            .foregroundColor(.secondary)
                    }
                }
            }
            
            Section(header: Text("Sets")) {
                ForEach(Array(log.sets.enumerated()), id: \.offset) { index, set in
                    HStack {
                        Text("Set \(index + 1)")
                            .fontWeight(.medium)
                        Spacer()
                        VStack(alignment: .trailing) {
                            Text("\(set.reps) x \(set.weight, specifier: "%.1f") kg")
                            if set.timeInSeconds > 0 {
                                Text("\(set.timeInSeconds)s")
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                            }
                        }
                    }
                }
            }
        }
        .navigationTitle("Workout Details")
        .navigationBarTitleDisplayMode(.inline)
    }
}
