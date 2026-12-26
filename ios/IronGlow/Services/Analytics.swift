import Foundation

/// Pure, testable calculations used across the app.
enum HealthMath {
    static func bmi(weightKg: Double, heightCm: Double) -> Double? {
        guard weightKg > 0, heightCm > 0 else { return nil }
        let m = heightCm / 100
        return weightKg / (m * m)
    }

    static func bmiCategory(_ bmi: Double) -> String {
        switch bmi {
        case ..<18.5: return "Underweight"
        case ..<25: return "Normal"
        case ..<30: return "Overweight"
        case ..<35: return "Obesity I"
        case ..<40: return "Obesity II"
        default: return "Obesity III"
        }
    }

    static func healthyWeightRange(heightCm: Double) -> ClosedRange<Double> {
        let m = heightCm / 100
        return (18.5 * m * m)...(24.9 * m * m)
    }

    /// Mifflin-St Jeor resting metabolic rate.
    static func rmr(weightKg: Double, heightCm: Double, age: Int, sex: Sex) -> Double {
        let base = 10 * weightKg + 6.25 * heightCm - 5 * Double(age)
        return sex == .male ? base + 5 : base - 161
    }

    static func tdee(rmr: Double, activityFactor: Double) -> Double { rmr * max(activityFactor, 1.0) }

    /// Calorie target respecting guardrails: never below RMR or 1,200 kcal.
    static func calorieTarget(tdee: Double, rmr: Double, deficit: Int) -> Double {
        max(tdee - Double(deficit), rmr, 1200)
    }

    /// U.S. Navy body-fat estimate. Inputs in cm.
    static func navyBodyFat(sex: Sex, heightCm: Double, neckCm: Double, waistCm: Double, hipsCm: Double) -> Double? {
        let inch = 2.54
        let h = heightCm / inch, n = neckCm / inch, w = waistCm / inch, hip = hipsCm / inch
        switch sex {
        case .male:
            guard w - n > 0, h > 0 else { return nil }
            let v = 86.010 * log10(w - n) - 70.041 * log10(h) + 36.76
            return v.isFinite ? max(v, 2) : nil
        case .female:
            guard w + hip - n > 0, h > 0, hip > 0 else { return nil }
            let v = 163.205 * log10(w + hip - n) - 97.684 * log10(h) - 78.387
            return v.isFinite ? max(v, 8) : nil
        }
    }

    static func waistToHeight(waistCm: Double, heightCm: Double) -> Double? {
        guard waistCm > 0, heightCm > 0 else { return nil }
        return waistCm / heightCm
    }
}

struct WeightPoint: Identifiable {
    let id = UUID()
    let date: Date
    let kg: Double
    let rollingAvg: Double
}

enum WeightStats {
    /// Daily points (last entry per day) with a 7-day trailing rolling average.
    static func points(_ entries: [WeightEntry]) -> [WeightPoint] {
        let cal = DateKey.calendar
        var byDay: [Date: WeightEntry] = [:]
        for e in entries {
            let day = cal.startOfDay(for: e.date)
            if let existing = byDay[day], existing.date > e.date { continue }
            byDay[day] = e
        }
        let days = byDay.keys.sorted()
        return days.compactMap { day in
            guard let entry = byDay[day] else { return nil }
            let windowStart = cal.date(byAdding: .day, value: -6, to: day) ?? day
            let window = days.filter { $0 >= windowStart && $0 <= day }.compactMap { byDay[$0]?.weightKg }
            let avg = window.isEmpty ? entry.weightKg : window.reduce(0, +) / Double(window.count)
            return WeightPoint(date: day, kg: entry.weightKg, rollingAvg: avg)
        }
    }

    static func average(_ entries: [WeightEntry], from start: Date, to end: Date) -> Double? {
        let values = entries.filter { $0.date >= start && $0.date < end }.map(\.weightKg)
        guard !values.isEmpty else { return nil }
        return values.reduce(0, +) / Double(values.count)
    }

    /// Average of the last 7 days minus the average of the 7 days before.
    static func weeklyChange(_ entries: [WeightEntry], now: Date = .now) -> Double? {
        let cal = DateKey.calendar
        let tomorrow = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) ?? now
        let weekAgo = cal.date(byAdding: .day, value: -7, to: tomorrow) ?? now
        let twoWeeksAgo = cal.date(byAdding: .day, value: -14, to: tomorrow) ?? now
        guard let current = average(entries, from: weekAgo, to: tomorrow),
              let prior = average(entries, from: twoWeeksAgo, to: weekAgo) else { return nil }
        return current - prior
    }

    static func rolling7(_ entries: [WeightEntry]) -> Double? { points(entries).last?.rollingAvg }
}

struct DayValue: Identifiable, Hashable {
    let date: Date
    let value: Double
    var id: Date { date }
}

/// Habit completion analytics.
struct HabitAnalytics {
    let blocks: [HabitBlock]
    let logs: [HabitLog]
    let startDate: Date

    private var index: [String: HabitStatus] {
        var dict: [String: HabitStatus] = [:]
        for log in logs { dict["\(log.habitID.uuidString)|\(log.dateKey)"] = log.status }
        return dict
    }

    func status(_ block: HabitBlock, on date: Date, index: [String: HabitStatus]? = nil) -> HabitStatus {
        let idx = index ?? self.index
        return idx["\(block.id.uuidString)|\(DateKey.key(for: date))"] ?? .pending
    }

    func scheduled(on date: Date) -> [HabitBlock] {
        blocks.filter { $0.isScheduled(on: date, calendar: DateKey.calendar) }
    }

    /// Fraction (0...1) of scheduled habits marked done on a date.
    func completion(on date: Date, index: [String: HabitStatus]? = nil) -> Double {
        let idx = index ?? self.index
        let s = scheduled(on: date)
        guard !s.isEmpty else { return 0 }
        let done = s.filter { status($0, on: date, index: idx) == .done }.count
        return Double(done) / Double(s.count)
    }

    func completionSeries(days: Int, end: Date = .now) -> [DayValue] {
        let idx = index
        return DateKey.lastDays(days, endingAt: end).map { DayValue(date: $0, value: completion(on: $0, index: idx)) }
    }

    /// Current & longest streak for one habit (counting only scheduled days since start).
    func streaks(for block: HabitBlock, now: Date = .now) -> (current: Int, longest: Int) {
        let idx = index
        let cal = DateKey.calendar
        let start = cal.startOfDay(for: min(startDate, earliestLogDate ?? startDate))
        let today = cal.startOfDay(for: now)
        var day = start
        var run = 0, longest = 0
        var statuses: [(Date, HabitStatus)] = []
        while day <= today {
            if block.isScheduled(on: day, calendar: cal) {
                statuses.append((day, status(block, on: day, index: idx)))
            }
            guard let next = cal.date(byAdding: .day, value: 1, to: day) else { break }
            day = next
        }
        for (_, s) in statuses {
            if s == .done { run += 1; longest = max(longest, run) } else { run = 0 }
        }
        // Current streak: walk back; today pending does not break the streak.
        var current = 0
        for (index, entry) in statuses.reversed().enumerated() {
            if entry.1 == .done { current += 1 }
            else if index == 0 && entry.0 == today && entry.1 == .pending { continue }
            else { break }
        }
        return (current, longest)
    }

    /// Overall streak: consecutive days with ≥ threshold completion (today allowed to be in progress).
    func overallStreaks(threshold: Double = 0.8, now: Date = .now) -> (current: Int, longest: Int) {
        let idx = index
        let cal = DateKey.calendar
        let start = cal.startOfDay(for: min(startDate, earliestLogDate ?? startDate))
        let today = cal.startOfDay(for: now)
        var days: [(Date, Bool)] = []
        var day = start
        while day <= today {
            days.append((day, completion(on: day, index: idx) >= threshold))
            guard let next = cal.date(byAdding: .day, value: 1, to: day) else { break }
            day = next
        }
        var run = 0, longest = 0
        for (_, ok) in days { if ok { run += 1; longest = max(longest, run) } else { run = 0 } }
        var current = 0
        for (i, entry) in days.reversed().enumerated() {
            if entry.1 { current += 1 }
            else if i == 0 && entry.0 == today { continue }
            else { break }
        }
        return (current, longest)
    }

    private var earliestLogDate: Date? {
        logs.compactMap { DateKey.date(from: $0.dateKey) }.min()
    }
}

enum DrinkStats {
    /// Consecutive alcohol-free days ending today (today counts if no alcohol logged yet).
    static func alcoholFreeStreak(_ drinks: [DrinkEntry], since start: Date, now: Date = .now) -> (current: Int, longest: Int) {
        let cal = DateKey.calendar
        let alcoholDays = Set(drinks.filter { $0.isAlcohol && $0.count > 0 }.map { DateKey.key(for: $0.date) })
        let firstDay = cal.startOfDay(for: min(start, drinks.map(\.date).min() ?? start))
        let today = cal.startOfDay(for: now)
        var run = 0, longest = 0
        var day = firstDay
        while day <= today {
            if alcoholDays.contains(DateKey.key(for: day)) { run = 0 } else { run += 1; longest = max(longest, run) }
            guard let next = cal.date(byAdding: .day, value: 1, to: day) else { break }
            day = next
        }
        return (run, longest)
    }
}
