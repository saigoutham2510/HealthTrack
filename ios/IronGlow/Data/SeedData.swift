import Foundation
import SwiftData

enum SeedData {
    static let didSeedKey = "didSeedBaseline_v1"

    /// Default routine blocks. Weekdays: 1 = Sun, 2 = Mon ... 7 = Sat.
    static func defaultBlocks() -> [HabitBlock] {
        var order = 0
        func next() -> Int { order += 1; return order }
        return [
            HabitBlock(title: "Full-Body Strength Circuit",
                       details: "Goblet squats, push-ups/incline presses, rows, Romanian deadlifts. Progressive overload: +1 rep or a small load increment each session.",
                       kind: .strength, start: 7 * 60, end: 7 * 60 + 35, weekdays: [2, 4, 6], sortOrder: next()),
            HabitBlock(title: "Active Recovery & Cardio",
                       details: "Brisk walking, cycling or incline treadmill in Zone 2.",
                       kind: .recovery, start: 7 * 60, end: 7 * 60 + 30, weekdays: [3, 5, 7], sortOrder: next()),
            HabitBlock(title: "Drink Water – Morning Hydration",
                       details: "500 mL water before coffee/tea.",
                       kind: .water, start: 8 * 60, end: 8 * 60 + 15, sortOrder: next()),
            HabitBlock(title: "Morning Skincare Routine",
                       details: "Cleanse, moisturize, SPF 30+.",
                       kind: .skincareAM, start: 8 * 60 + 15, end: 8 * 60 + 25, sortOrder: next()),
            HabitBlock(title: "High-Protein Hair-Health Breakfast",
                       details: "30 g+ protein with biotin/iron/zinc foods (eggs, moong, palak).",
                       kind: .meal, start: 8 * 60 + 30, end: 9 * 60, sortOrder: next()),
            HabitBlock(title: "High-Protein Lunch",
                       details: "Palm-sized protein, half plate vegetables, measured oil.",
                       kind: .meal, start: 12 * 60 + 30, end: 13 * 60, sortOrder: next()),
            HabitBlock(title: "Post-Meal Step Block",
                       details: "Brisk 10–15 min walk. Aim for similar walks after breakfast and dinner.",
                       kind: .steps, start: 13 * 60, end: 13 * 60 + 15, sortOrder: next()),
            HabitBlock(title: "Drink Water – Afternoon Refill",
                       details: "Refill and finish 500 mL.",
                       kind: .water, start: 15 * 60, end: 15 * 60 + 15, sortOrder: next()),
            HabitBlock(title: "Quick High-Protein Dinner",
                       details: "Lean protein + vegetables; keep carbs modest.",
                       kind: .meal, start: 18 * 60 + 30, end: 19 * 60, sortOrder: next()),
            HabitBlock(title: "Kitchen Curfew & Wind-Down",
                       details: "Stop eating 2–3 hrs before bed, dim lights, no screens.",
                       kind: .curfew, start: 20 * 60, end: 20 * 60 + 30, sortOrder: next()),
            HabitBlock(title: "Evening Skincare Routine",
                       details: "Cleanse, treatment, night moisturizer.",
                       kind: .skincarePM, start: 20 * 60 + 30, end: 20 * 60 + 40, sortOrder: next()),
            HabitBlock(title: "Alcohol Pause & Zero Liquid/Grazing Calories",
                       details: "Daily guardrail. 80/20 rule: 80% of the time stick to plan; an occasional planned treat is fine – no mindless sipping or grazing.",
                       kind: .guardrail, start: 21 * 60, end: 21 * 60 + 5, notify: true, isGuardrail: true, sortOrder: next())
        ]
    }

    @MainActor
    static func seedIfNeeded(context: ModelContext) {
        let profileCount = (try? context.fetchCount(FetchDescriptor<UserProfile>())) ?? 0
        if profileCount == 0 {
            let profile = UserProfile()
            profile.startDate = DateKey.daysAgo(7)
            context.insert(profile)
        }

        let habitCount = (try? context.fetchCount(FetchDescriptor<HabitBlock>())) ?? 0
        if habitCount == 0 {
            defaultBlocks().forEach { context.insert($0) }
        }

        let defaults = UserDefaults.standard
        if !defaults.bool(forKey: didSeedKey) {
            let weightCount = (try? context.fetchCount(FetchDescriptor<WeightEntry>())) ?? 0
            if weightCount == 0 {
                let start = DateKey.calendar.date(byAdding: .hour, value: 7, to: DateKey.daysAgo(7)) ?? .now
                let latest = DateKey.calendar.date(byAdding: .hour, value: 7, to: DateKey.daysAgo(1)) ?? .now
                context.insert(WeightEntry(date: start, weightKg: 99.0, note: "Starting weight", source: "seed"))
                context.insert(WeightEntry(date: latest, weightKg: 98.4, note: "Latest weight", source: "seed"))
            }
            defaults.set(true, forKey: didSeedKey)
        }
        try? context.save()
    }

    @MainActor
    static func resetRoutine(context: ModelContext) {
        if let blocks = try? context.fetch(FetchDescriptor<HabitBlock>()) {
            blocks.forEach { context.delete($0) }
        }
        defaultBlocks().forEach { context.insert($0) }
        try? context.save()
    }
}

@MainActor
enum Persistence {
    static let container: ModelContainer = {
        let schema = Schema(AppSchema.models)
        do {
            return try ModelContainer(for: schema, configurations: [ModelConfiguration(schema: schema, isStoredInMemoryOnly: false, cloudKitDatabase: .none)])
        } catch {
            // Fall back to an in-memory store so the app still launches; data will not persist this session.
            do {
                return try ModelContainer(for: schema, configurations: [ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)])
            } catch {
                fatalError("Unable to create SwiftData container: \(error)")
            }
        }
    }()
}
