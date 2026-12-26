import Foundation

enum TrainingStyle: String, CaseIterable, Codable, Identifiable {
    case hypertrophy = "Science-Based Hypertrophy"
    case athletic = "Athletic / Injury-Proof"
    case circuit = "Circuit Conditioning"
    case compound = "Progressive Overload Compounds"
    case lowImpact = "Low-Impact Cardio"
    case mobility = "Mobility & Recovery"
    var id: String { rawValue }
    var blurb: String {
        switch self {
        case .hypertrophy: return "Controlled tempo, full range of motion, 6–15 reps close to failure (1–3 reps in reserve)."
        case .athletic: return "Single-leg, anti-rotation and carry patterns that bulletproof knees, hips and lower back."
        case .circuit: return "Minimal rest, full-body supersets to keep heart rate up and finish in 35 minutes."
        case .compound: return "Big multi-joint lifts; add +1 rep per session, then a small load jump when you hit the top of the range."
        case .lowImpact: return "Zone-2 cardio you can talk through: joint-friendly and great for fat oxidation."
        case .mobility: return "Light movement to restore range and speed recovery between strength days."
        }
    }
}

struct Exercise: Identifiable, Hashable, Codable {
    let id: String
    let name: String
    let dayType: WorkoutDayType
    let style: TrainingStyle
    let muscles: String
    let equipment: String
    let defaultSets: Int
    let defaultReps: Int
    /// For timed/cardio movements.
    let defaultMinutes: Int
    let cues: [String]
    /// Pattern used to keep shuffled workouts balanced (squat, hinge, push, pull, core, cardio...).
    let pattern: String

    var isTimed: Bool { defaultMinutes > 0 }
    var prescription: String {
        isTimed ? "\(defaultMinutes) min" : "\(defaultSets) × \(defaultReps)"
    }
}

enum ExerciseLibrary {
    static let all: [Exercise] = [
        // Strength – squat pattern
        Exercise(id: "goblet-squat", name: "Goblet Squat", dayType: .strength, style: .compound, muscles: "Quads, glutes, core", equipment: "Dumbbell/Kettlebell",
                 defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ["Hold bell at chest, elbows down", "Sit between hips, chest tall", "Drive through mid-foot"], pattern: "squat"),
        Exercise(id: "split-squat", name: "Rear-Foot Elevated Split Squat", dayType: .strength, style: .athletic, muscles: "Quads, glutes", equipment: "Bench + dumbbells",
                 defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ["Front shin slightly forward", "Lower straight down", "Keep hips square"], pattern: "squat"),
        Exercise(id: "box-squat", name: "Tempo Box Squat (3-1-1)", dayType: .strength, style: .hypertrophy, muscles: "Quads, glutes", equipment: "Box/Chair, dumbbells",
                 defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ["3 s down", "Pause on box without relaxing", "Stand explosively"], pattern: "squat"),
        // Hinge
        Exercise(id: "rdl", name: "Romanian Deadlift", dayType: .strength, style: .compound, muscles: "Hamstrings, glutes, back", equipment: "Dumbbells/Barbell",
                 defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ["Soft knees, push hips back", "Weights close to legs", "Neutral spine, stop at mid-shin"], pattern: "hinge"),
        Exercise(id: "single-leg-rdl", name: "Single-Leg RDL", dayType: .strength, style: .athletic, muscles: "Hamstrings, glutes, balance", equipment: "Dumbbell",
                 defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ["Hips level", "Reach back with free leg", "Slow eccentric"], pattern: "hinge"),
        Exercise(id: "kb-swing", name: "Kettlebell Swing", dayType: .strength, style: .circuit, muscles: "Posterior chain, conditioning", equipment: "Kettlebell",
                 defaultSets: 3, defaultReps: 15, defaultMinutes: 0, cues: ["Hike the bell back", "Snap hips forward", "Float to chest height"], pattern: "hinge"),
        Exercise(id: "glute-bridge", name: "Hip Thrust / Glute Bridge", dayType: .strength, style: .hypertrophy, muscles: "Glutes", equipment: "Bench, dumbbell",
                 defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ["Chin tucked", "Ribs down", "Squeeze 1 s at top"], pattern: "hinge"),
        // Push
        Exercise(id: "push-up", name: "Push-Up / Incline Push-Up", dayType: .strength, style: .compound, muscles: "Chest, triceps, shoulders", equipment: "Bodyweight/Bench",
                 defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ["Body in a straight plank", "Elbows ~45°", "Lower incline as you progress"], pattern: "push"),
        Exercise(id: "db-incline-press", name: "Dumbbell Incline Press", dayType: .strength, style: .hypertrophy, muscles: "Upper chest, front delts", equipment: "Adjustable bench, dumbbells",
                 defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ["30° bench", "Shoulder blades pinned", "Deep stretch at bottom"], pattern: "push"),
        Exercise(id: "db-ohp", name: "Half-Kneeling DB Overhead Press", dayType: .strength, style: .athletic, muscles: "Shoulders, core", equipment: "Dumbbell",
                 defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ["Squeeze back glute", "Press slightly in front", "No lower-back arch"], pattern: "push"),
        // Pull
        Exercise(id: "db-row", name: "One-Arm Dumbbell Row", dayType: .strength, style: .compound, muscles: "Lats, mid-back, biceps", equipment: "Dumbbell, bench",
                 defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ["Flat back", "Pull elbow to hip", "Pause and lower slowly"], pattern: "pull"),
        Exercise(id: "chest-supported-row", name: "Chest-Supported Row", dayType: .strength, style: .hypertrophy, muscles: "Upper back, rear delts", equipment: "Incline bench, dumbbells",
                 defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ["Chest glued to pad", "Lead with elbows", "Full stretch each rep"], pattern: "pull"),
        Exercise(id: "band-pull-apart", name: "Band Pull-Apart / Face Pull", dayType: .strength, style: .athletic, muscles: "Rear delts, rotator cuff", equipment: "Resistance band",
                 defaultSets: 2, defaultReps: 15, defaultMinutes: 0, cues: ["Arms straight", "Squeeze shoulder blades", "Controlled return"], pattern: "pull"),
        Exercise(id: "inverted-row", name: "Inverted Row (Table/Bar)", dayType: .strength, style: .circuit, muscles: "Back, biceps", equipment: "Sturdy table or bar",
                 defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ["Body rigid", "Pull chest to bar", "Lower under control"], pattern: "pull"),
        // Core / carry
        Exercise(id: "farmer-carry", name: "Farmer's Carry", dayType: .strength, style: .athletic, muscles: "Grip, core, traps", equipment: "Heavy dumbbells",
                 defaultSets: 3, defaultReps: 40, defaultMinutes: 0, cues: ["Tall posture", "Short quick steps", "Reps = metres"], pattern: "core"),
        Exercise(id: "dead-bug", name: "Dead Bug", dayType: .strength, style: .athletic, muscles: "Deep core", equipment: "Mat",
                 defaultSets: 2, defaultReps: 10, defaultMinutes: 0, cues: ["Lower back pressed down", "Opposite arm/leg", "Exhale fully"], pattern: "core"),
        Exercise(id: "plank", name: "Front Plank (reps = seconds)", dayType: .strength, style: .circuit, muscles: "Core", equipment: "Mat",
                 defaultSets: 3, defaultReps: 30, defaultMinutes: 0, cues: ["Squeeze glutes", "Elbows under shoulders", "Breathe"], pattern: "core"),
        Exercise(id: "mountain-climber", name: "Mountain Climbers", dayType: .strength, style: .circuit, muscles: "Core, conditioning", equipment: "Bodyweight",
                 defaultSets: 3, defaultReps: 20, defaultMinutes: 0, cues: ["Hips level", "Drive knees fast", "Stay light on toes"], pattern: "core"),
        // Recovery / cardio
        Exercise(id: "brisk-walk", name: "Brisk Walk (Zone 2)", dayType: .recovery, style: .lowImpact, muscles: "Cardio", equipment: "Outdoors/Treadmill",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 30, cues: ["~100–120 steps/min", "Can talk in full sentences", "Arms swinging"], pattern: "cardio"),
        Exercise(id: "incline-walk", name: "Incline Treadmill Walk", dayType: .recovery, style: .lowImpact, muscles: "Glutes, calves, cardio", equipment: "Treadmill",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 25, cues: ["8–12% incline, 4.5–5.5 km/h", "Don't hold rails", "Nasal breathing if possible"], pattern: "cardio"),
        Exercise(id: "cycling", name: "Easy Cycling", dayType: .recovery, style: .lowImpact, muscles: "Quads, cardio", equipment: "Bike/Stationary bike",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 30, cues: ["Cadence 80–90 rpm", "Light resistance", "Zone 2 heart rate"], pattern: "cardio"),
        Exercise(id: "stairs", name: "Stair Walk Intervals", dayType: .recovery, style: .lowImpact, muscles: "Legs, cardio", equipment: "Stairs",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 15, cues: ["Steady pace up", "Walk down slowly", "Hold rail if needed"], pattern: "cardio"),
        Exercise(id: "swim", name: "Easy Swim / Aqua Walk", dayType: .recovery, style: .lowImpact, muscles: "Full body", equipment: "Pool",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 25, cues: ["Relaxed strokes", "Rest at walls as needed"], pattern: "cardio"),
        Exercise(id: "hip-mobility", name: "90/90 Hip & T-Spine Flow", dayType: .recovery, style: .mobility, muscles: "Hips, thoracic spine", equipment: "Mat",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 8, cues: ["Slow transitions", "Breathe into stretch", "No pain"], pattern: "mobility"),
        Exercise(id: "cat-cow", name: "Cat-Cow + World's Greatest Stretch", dayType: .recovery, style: .mobility, muscles: "Spine, hips", equipment: "Mat",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 6, cues: ["Segment the spine", "5 reps each side"], pattern: "mobility"),
        Exercise(id: "foam-roll", name: "Foam Roll Quads/Glutes/Upper Back", dayType: .recovery, style: .mobility, muscles: "Soft tissue", equipment: "Foam roller",
                 defaultSets: 1, defaultReps: 0, defaultMinutes: 6, cues: ["30–60 s per area", "Avoid lower back & joints"], pattern: "mobility")
    ]

    static func exercise(id: String) -> Exercise? { all.first { $0.id == id } }

    static func pool(for dayType: WorkoutDayType) -> [Exercise] { all.filter { $0.dayType == dayType } }

    /// Builds a balanced workout. Locked exercises are always kept; remaining slots are filled by pattern.
    static func shuffle(dayType: WorkoutDayType, lockedIDs: Set<String>) -> [Exercise] {
        let pool = pool(for: dayType)
        let locked = pool.filter { lockedIDs.contains($0.id) }
        var result = locked
        let patterns: [String] = dayType == .strength
            ? ["squat", "hinge", "push", "pull", "core"]
            : ["cardio", "mobility"]
        for pattern in patterns where !result.contains(where: { $0.pattern == pattern }) {
            if let pick = pool.filter({ $0.pattern == pattern && !result.contains($0) }).randomElement() {
                result.append(pick)
            }
        }
        // Strength day: add a 6th movement for a little extra volume if time allows.
        if dayType == .strength, result.count < 6,
           let extra = pool.filter({ !result.contains($0) && ($0.pattern == "pull" || $0.pattern == "hinge") }).randomElement() {
            result.append(extra)
        }
        return result
    }
}
