import Foundation
import SwiftData

@Model
final class Routine {
    var id: UUID
    var name: String
    @Relationship(deleteRule: .nullify) var exercises: [Exercise]?
    
    init(name: String, exercises: [Exercise]? = nil) {
        self.id = UUID()
        self.name = name
        self.exercises = exercises
    }
}

@Model
final class Exercise {
    var id: UUID
    var name: String
    var category: String
    var videoURL: URL?
    var photoData: Data?
    var videoData: Data?
    var instructions: String?
    var progressionType: String?
    
    @Relationship(deleteRule: .cascade, inverse: \WorkoutLog.exercise)
    var logs: [WorkoutLog]?
    
    init(name: String, category: String, videoURL: URL? = nil, photoData: Data? = nil, videoData: Data? = nil, instructions: String? = nil, progressionType: String? = nil) {
        self.id = UUID()
        self.name = name
        self.category = category
        self.videoURL = videoURL
        self.photoData = photoData
        self.videoData = videoData
        self.instructions = instructions
        self.progressionType = progressionType
    }
}

@Model
final class WorkoutLog {
    var id: UUID
    var date: Date
    var exercise: Exercise?
    
    @Relationship(deleteRule: .cascade, inverse: \ExerciseSet.workoutLog)
    var sets: [ExerciseSet]
    
    var totalVolume: Double {
        sets.reduce(0) { $0 + ($1.weight * Double($1.reps)) }
    }
    
    init(date: Date, exercise: Exercise? = nil, sets: [ExerciseSet] = []) {
        self.id = UUID()
        self.date = date
        self.exercise = exercise
        self.sets = sets
    }
}

@Model
final class ExerciseSet {
    var id: UUID
    var reps: Int
    var weight: Double
    var timeInSeconds: Int
    var gate1Time: Double
    var gate2Time: Double
    var gate3Time: Double
    var rpe: Double?
    var formQuality: String?
    var pptStable: Bool
    
    var workoutLog: WorkoutLog?
    
    init(reps: Int, weight: Double, timeInSeconds: Int = 0, gate1Time: Double = 0, gate2Time: Double = 0, gate3Time: Double = 0, rpe: Double? = nil, formQuality: String? = "clean", pptStable: Bool = true) {
        self.id = UUID()
        self.reps = reps
        self.weight = weight
        self.timeInSeconds = timeInSeconds
        self.gate1Time = gate1Time
        self.gate2Time = gate2Time
        self.gate3Time = gate3Time
        self.rpe = rpe
        self.formQuality = formQuality
        self.pptStable = pptStable
    }
}

@Model
final class ZNSLog {
    var id: UUID
    var date: Date
    var sleepHours: Double
    var sorenessLevel: Int
    var stressLevel: Int
    
    var readinessScore: Double {
        let sleepFactor = min(sleepHours / 8.0, 1.0)
        let recoveryFactor = (20.0 - Double(sorenessLevel + stressLevel)) / 20.0
        return (sleepFactor * 0.6 + recoveryFactor * 0.4) * 100.0
    }
    
    init(date: Date, sleepHours: Double, sorenessLevel: Int, stressLevel: Int) {
        self.id = UUID()
        self.date = date
        self.sleepHours = sleepHours
        self.sorenessLevel = sorenessLevel
        self.stressLevel = stressLevel
    }
}
