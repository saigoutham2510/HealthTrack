import Foundation
import SwiftData

// MARK: - Enumerations (stored as raw strings for SwiftData safety)

enum Sex: String, CaseIterable, Codable, Identifiable {
    case male, female
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

enum DietPreference: String, CaseIterable, Codable, Identifiable {
    case nonVeg, eggetarian, vegetarian
    var id: String { rawValue }
    var label: String {
        switch self {
        case .nonVeg: return "Non-Veg"
        case .eggetarian: return "Eggetarian"
        case .vegetarian: return "Vegetarian"
        }
    }
    /// Which recipe diets are allowed for this preference.
    var allowedRecipeDiets: Set<DietPreference> {
        switch self {
        case .nonVeg: return [.nonVeg, .eggetarian, .vegetarian]
        case .eggetarian: return [.eggetarian, .vegetarian]
        case .vegetarian: return [.vegetarian]
        }
    }
}

enum HabitKind: String, CaseIterable, Codable, Identifiable {
    case strength, recovery, water, skincareAM, skincarePM, meal, steps, curfew, guardrail, custom
    var id: String { rawValue }
    var label: String {
        switch self {
        case .strength: return "Strength"
        case .recovery: return "Active Recovery"
        case .water: return "Hydration"
        case .skincareAM: return "AM Skincare"
        case .skincarePM: return "PM Skincare"
        case .meal: return "Meal"
        case .steps: return "Steps"
        case .curfew: return "Wind-Down"
        case .guardrail: return "Guardrail"
        case .custom: return "Custom"
        }
    }
    var symbol: String {
        switch self {
        case .strength: return "dumbbell.fill"
        case .recovery: return "figure.walk"
        case .water: return "drop.fill"
        case .skincareAM: return "sun.max.fill"
        case .skincarePM: return "moon.stars.fill"
        case .meal: return "fork.knife"
        case .steps: return "shoeprints.fill"
        case .curfew: return "bed.double.fill"
        case .guardrail: return "shield.lefthalf.filled"
        case .custom: return "checkmark.circle"
        }
    }
}

enum HabitStatus: String, CaseIterable, Codable {
    case done, skipped, pending
}

enum DrinkType: String, CaseIterable, Codable, Identifiable {
    case water, electrolytes, teaCoffee, sugary, beer, spirits, wine, other
    var id: String { rawValue }
    var label: String {
        switch self {
        case .water: return "Water"
        case .electrolytes: return "Electrolytes/Chaas"
        case .teaCoffee: return "Tea/Coffee"
        case .sugary: return "Sugary/Soda"
        case .beer: return "Beer"
        case .spirits: return "Whiskey/Spirits"
        case .wine: return "Wine/Cocktails"
        case .other: return "Other"
        }
    }
    var symbol: String {
        switch self {
        case .water: return "drop.fill"
        case .electrolytes: return "bolt.heart.fill"
        case .teaCoffee: return "cup.and.saucer.fill"
        case .sugary: return "takeoutbag.and.cup.and.straw.fill"
        case .beer: return "mug.fill"
        case .spirits: return "wineglass"
        case .wine: return "wineglass.fill"
        case .other: return "questionmark.circle"
        }
    }
    var defaultVolumeML: Int {
        switch self {
        case .water: return 500
        case .electrolytes: return 250
        case .teaCoffee: return 150
        case .sugary: return 330
        case .beer: return 330
        case .spirits: return 60
        case .wine: return 150
        case .other: return 250
        }
    }
    /// Approximate kcal for one default serving.
    var defaultKcal: Int {
        switch self {
        case .water: return 0
        case .electrolytes: return 40
        case .teaCoffee: return 60
        case .sugary: return 140
        case .beer: return 150
        case .spirits: return 140
        case .wine: return 125
        case .other: return 50
        }
    }
    var isAlcoholic: Bool { self == .beer || self == .spirits || self == .wine }
}

enum WorkoutDayType: String, CaseIterable, Codable, Identifiable {
    case strength, recovery
    var id: String { rawValue }
    var label: String { self == .strength ? "Strength" : "Active Recovery" }
}

// MARK: - SwiftData Models

@Model
final class UserProfile {
    var age: Int = 33
    var sexRaw: String = Sex.male.rawValue
    var heightCm: Double = 173
    var startingWeightKg: Double = 99.0
    var targetWeightKg: Double = 75.0
    var paceMinKgPerWeek: Double = 0.5
    var paceMaxKgPerWeek: Double = 1.0
    var proteinMinGPerKg: Double = 1.6
    var proteinMaxGPerKg: Double = 2.0
    var deficitMinKcal: Int = 500
    var deficitMaxKcal: Int = 750
    var activityFactor: Double = 1.375
    var dietRaw: String = DietPreference.nonVeg.rawValue
    var timeZoneID: String = "America/Chicago"
    var useDeviceTimeZone: Bool = true
    var startDate: Date = Date()
    var lastMedicalCheckIn: Date?
    var medicalCheckInIntervalDays: Int = 90

    init() {}

    var sex: Sex {
        get { Sex(rawValue: sexRaw) ?? .male }
        set { sexRaw = newValue.rawValue }
    }
    var diet: DietPreference {
        get { DietPreference(rawValue: dietRaw) ?? .nonVeg }
        set { dietRaw = newValue.rawValue }
    }
}

@Model
final class WeightEntry {
    var date: Date = Date()
    var weightKg: Double = 0
    var note: String = ""
    var source: String = "manual"

    init(date: Date = .now, weightKg: Double, note: String = "", source: String = "manual") {
        self.date = date
        self.weightKg = weightKg
        self.note = note
        self.source = source
    }
}

@Model
final class HabitBlock {
    var id: UUID = UUID()
    var title: String = ""
    var details: String = ""
    var kindRaw: String = HabitKind.custom.rawValue
    /// Minutes after midnight.
    var startMinutes: Int = 480
    var endMinutes: Int = 495
    /// Comma separated Calendar weekdays (1 = Sunday ... 7 = Saturday). Empty = every day.
    var weekdaysRaw: String = ""
    var notify: Bool = true
    var isGuardrail: Bool = false
    var sortOrder: Int = 0
    var isActive: Bool = true

    init(title: String, details: String, kind: HabitKind, start: Int, end: Int,
         weekdays: [Int] = [], notify: Bool = true, isGuardrail: Bool = false, sortOrder: Int = 0) {
        self.id = UUID()
        self.title = title
        self.details = details
        self.kindRaw = kind.rawValue
        self.startMinutes = start
        self.endMinutes = end
        self.weekdaysRaw = weekdays.map(String.init).joined(separator: ",")
        self.notify = notify
        self.isGuardrail = isGuardrail
        self.sortOrder = sortOrder
    }

    var kind: HabitKind {
        get { HabitKind(rawValue: kindRaw) ?? .custom }
        set { kindRaw = newValue.rawValue }
    }

    var weekdays: [Int] {
        get { weekdaysRaw.split(separator: ",").compactMap { Int($0.trimmingCharacters(in: .whitespaces)) }.filter { (1...7).contains($0) } }
        set { weekdaysRaw = Array(Set(newValue)).sorted().map(String.init).joined(separator: ",") }
    }

    var isDaily: Bool { weekdays.isEmpty || weekdays.count == 7 }

    func isScheduled(on date: Date, calendar: Calendar = .current) -> Bool {
        guard isActive else { return false }
        if isDaily { return true }
        return weekdays.contains(calendar.component(.weekday, from: date))
    }

    var timeRangeText: String {
        "\(TimeFormat.text(startMinutes))–\(TimeFormat.text(endMinutes))"
    }

    var daysText: String {
        if isDaily { return "Daily" }
        let symbols = Calendar.current.shortWeekdaySymbols
        return weekdays.compactMap { (1...7).contains($0) ? symbols[$0 - 1] : nil }.joined(separator: "/")
    }
}

@Model
final class HabitLog {
    var habitID: UUID = UUID()
    var dateKey: String = ""
    var statusRaw: String = HabitStatus.pending.rawValue
    var updatedAt: Date = Date()

    init(habitID: UUID, dateKey: String, status: HabitStatus) {
        self.habitID = habitID
        self.dateKey = dateKey
        self.statusRaw = status.rawValue
        self.updatedAt = .now
    }

    var status: HabitStatus {
        get { HabitStatus(rawValue: statusRaw) ?? .pending }
        set { statusRaw = newValue.rawValue; updatedAt = .now }
    }
}

@Model
final class DrinkEntry {
    var date: Date = Date()
    var typeRaw: String = DrinkType.water.rawValue
    var count: Int = 1
    var volumeML: Int = 250
    var kcal: Int = 0
    var isAlcohol: Bool = false
    var note: String = ""

    init(date: Date = .now, type: DrinkType, count: Int, volumeML: Int, kcal: Int, isAlcohol: Bool, note: String = "") {
        self.date = date
        self.typeRaw = type.rawValue
        self.count = count
        self.volumeML = volumeML
        self.kcal = kcal
        self.isAlcohol = isAlcohol
        self.note = note
    }

    var type: DrinkType { DrinkType(rawValue: typeRaw) ?? .other }
    var totalVolumeML: Int { volumeML * max(count, 0) }
    var totalKcal: Int { kcal * max(count, 0) }
}

@Model
final class SkincareLog {
    var dateKey: String = ""
    /// "AM" or "PM"
    var period: String = "AM"
    /// Comma separated completed step names.
    var completedStepsRaw: String = ""

    init(dateKey: String, period: String) {
        self.dateKey = dateKey
        self.period = period
    }

    var completedSteps: Set<String> {
        get { Set(completedStepsRaw.split(separator: "|").map(String.init).filter { !$0.isEmpty }) }
        set { completedStepsRaw = newValue.sorted().joined(separator: "|") }
    }
}

@Model
final class WorkoutSession {
    var id: UUID = UUID()
    var date: Date = Date()
    var dayTypeRaw: String = WorkoutDayType.strength.rawValue
    var durationMinutes: Int = 0
    var notes: String = ""
    @Relationship(deleteRule: .cascade, inverse: \WorkoutSet.session)
    var sets: [WorkoutSet]? = []

    init(date: Date = .now, dayType: WorkoutDayType) {
        self.id = UUID()
        self.date = date
        self.dayTypeRaw = dayType.rawValue
    }

    var dayType: WorkoutDayType { WorkoutDayType(rawValue: dayTypeRaw) ?? .strength }
    var orderedSets: [WorkoutSet] {
        (sets ?? []).sorted { ($0.exerciseOrder, $0.setIndex) < ($1.exerciseOrder, $1.setIndex) }
    }
    var totalVolumeKg: Double {
        (sets ?? []).filter(\.completed).reduce(0) { $0 + Double($1.reps) * $1.loadKg }
    }
}

@Model
final class WorkoutSet {
    var exerciseID: String = ""
    var exerciseName: String = ""
    var exerciseOrder: Int = 0
    var setIndex: Int = 0
    var reps: Int = 0
    var loadKg: Double = 0
    var durationMinutes: Int = 0
    var completed: Bool = false
    var session: WorkoutSession?

    init(exerciseID: String, exerciseName: String, exerciseOrder: Int, setIndex: Int, reps: Int, loadKg: Double, durationMinutes: Int = 0) {
        self.exerciseID = exerciseID
        self.exerciseName = exerciseName
        self.exerciseOrder = exerciseOrder
        self.setIndex = setIndex
        self.reps = reps
        self.loadKg = loadKg
        self.durationMinutes = durationMinutes
    }
}

@Model
final class FavoriteExercise {
    var exerciseID: String = ""
    var locked: Bool = true
    init(exerciseID: String) { self.exerciseID = exerciseID }
}

@Model
final class BodyMeasurement {
    var date: Date = Date()
    var waistCm: Double = 0
    var neckCm: Double = 0
    var hipsCm: Double = 0
    var chestCm: Double = 0
    var thighCm: Double = 0

    init(date: Date = .now, waistCm: Double, neckCm: Double, hipsCm: Double, chestCm: Double, thighCm: Double) {
        self.date = date
        self.waistCm = waistCm
        self.neckCm = neckCm
        self.hipsCm = hipsCm
        self.chestCm = chestCm
        self.thighCm = thighCm
    }
}

@Model
final class CustomRecipe {
    var id: UUID = UUID()
    var title: String = ""
    var dietRaw: String = DietPreference.nonVeg.rawValue
    var mealTypeRaw: String = MealType.lunch.rawValue
    var kcal: Int = 0
    var proteinG: Int = 0
    /// Newline separated.
    var ingredientsRaw: String = ""
    var stepsRaw: String = ""
    var notes: String = ""
    var sourceText: String = ""
    var createdAt: Date = Date()

    init(title: String, diet: DietPreference, mealType: MealType, kcal: Int, proteinG: Int,
         ingredients: [String], steps: [String], notes: String = "", sourceText: String = "") {
        self.id = UUID()
        self.title = title
        self.dietRaw = diet.rawValue
        self.mealTypeRaw = mealType.rawValue
        self.kcal = kcal
        self.proteinG = proteinG
        self.ingredientsRaw = ingredients.joined(separator: "\n")
        self.stepsRaw = steps.joined(separator: "\n")
        self.notes = notes
        self.sourceText = sourceText
        self.createdAt = .now
    }

    var asRecipe: Recipe {
        Recipe(id: "custom-\(id.uuidString)",
               title: title,
               diet: DietPreference(rawValue: dietRaw) ?? .nonVeg,
               mealType: MealType(rawValue: mealTypeRaw) ?? .lunch,
               kcal: kcal,
               proteinG: proteinG,
               prepMinutes: 0,
               hairNutrients: [],
               ingredients: ingredientsRaw.split(separator: "\n").map(String.init),
               steps: stepsRaw.split(separator: "\n").map(String.init),
               tip: notes,
               isCustom: true)
    }
}

@Model
final class WearableMetric {
    var date: Date = Date()
    var source: String = "WHOOP"
    var recoveryScore: Double?
    var strain: Double?
    var sleepHours: Double?
    var restingHR: Double?
    var hrvMs: Double?
    var steps: Double?
    var activeKcal: Double?

    init(date: Date, source: String) {
        self.date = date
        self.source = source
    }
}

enum AppSchema {
    static let models: [any PersistentModel.Type] = [
        UserProfile.self, WeightEntry.self, HabitBlock.self, HabitLog.self, DrinkEntry.self,
        SkincareLog.self, WorkoutSession.self, WorkoutSet.self, FavoriteExercise.self,
        BodyMeasurement.self, CustomRecipe.self, WearableMetric.self
    ]
}
