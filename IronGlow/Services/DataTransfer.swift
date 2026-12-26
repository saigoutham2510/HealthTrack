import Foundation
import SwiftData

// MARK: - Backup DTOs

struct BackupFile: Codable {
    var version = 1
    var exportedAt = Date()
    var profile: ProfileDTO?
    var weights: [WeightDTO] = []
    var habits: [HabitDTO] = []
    var habitLogs: [HabitLogDTO] = []
    var drinks: [DrinkDTO] = []
    var skincare: [SkincareDTO] = []
    var workouts: [WorkoutDTO] = []
    var measurements: [MeasurementDTO] = []
    var recipes: [RecipeDTO] = []
    var favorites: [String] = []
    var wearables: [WearableDTO] = []
}

struct ProfileDTO: Codable {
    var age: Int, sex: String, heightCm: Double, startingWeightKg: Double, targetWeightKg: Double
    var paceMin: Double, paceMax: Double, proteinMin: Double, proteinMax: Double
    var deficitMin: Int, deficitMax: Int, activityFactor: Double, diet: String
    var timeZoneID: String, useDeviceTimeZone: Bool, startDate: Date, lastMedicalCheckIn: Date?
}
struct WeightDTO: Codable { var date: Date; var kg: Double; var note: String; var source: String }
struct HabitDTO: Codable {
    var id: UUID, title: String, details: String, kind: String, start: Int, end: Int
    var weekdays: String, notify: Bool, isGuardrail: Bool, sortOrder: Int, isActive: Bool
}
struct HabitLogDTO: Codable { var habitID: UUID; var dateKey: String; var status: String }
struct DrinkDTO: Codable { var date: Date; var type: String; var count: Int; var volumeML: Int; var kcal: Int; var isAlcohol: Bool; var note: String }
struct SkincareDTO: Codable { var dateKey: String; var period: String; var steps: String }
struct WorkoutDTO: Codable {
    var date: Date, dayType: String, durationMinutes: Int, notes: String
    var sets: [SetDTO]
}
struct SetDTO: Codable {
    var exerciseID: String, exerciseName: String, order: Int, setIndex: Int, reps: Int, loadKg: Double, minutes: Int, completed: Bool
}
struct MeasurementDTO: Codable { var date: Date; var waist: Double; var neck: Double; var hips: Double; var chest: Double; var thigh: Double }
struct RecipeDTO: Codable {
    var title: String, diet: String, meal: String, kcal: Int, protein: Int, ingredients: String, steps: String, notes: String
}
struct WearableDTO: Codable {
    var date: Date, source: String
    var recovery: Double?, strain: Double?, sleepHours: Double?, restingHR: Double?, hrv: Double?, steps: Double?, activeKcal: Double?
}

enum TransferError: LocalizedError {
    case unreadable, invalidFormat(String)
    var errorDescription: String? {
        switch self {
        case .unreadable: return "The file could not be read."
        case .invalidFormat(let detail): return "Unsupported file format: \(detail)"
        }
    }
}

@MainActor
enum DataTransfer {
    private static var encoder: JSONEncoder {
        let e = JSONEncoder()
        e.dateEncodingStrategy = .iso8601
        e.outputFormatting = [.prettyPrinted, .sortedKeys]
        return e
    }
    private static var decoder: JSONDecoder {
        let d = JSONDecoder()
        d.dateDecodingStrategy = .iso8601
        return d
    }

    private static func fetch<T: PersistentModel>(_ type: T.Type, _ context: ModelContext) -> [T] {
        (try? context.fetch(FetchDescriptor<T>())) ?? []
    }

    // MARK: Export

    static func makeBackup(context: ModelContext) -> BackupFile {
        var b = BackupFile()
        if let p = fetch(UserProfile.self, context).first {
            b.profile = ProfileDTO(age: p.age, sex: p.sexRaw, heightCm: p.heightCm, startingWeightKg: p.startingWeightKg,
                                   targetWeightKg: p.targetWeightKg, paceMin: p.paceMinKgPerWeek, paceMax: p.paceMaxKgPerWeek,
                                   proteinMin: p.proteinMinGPerKg, proteinMax: p.proteinMaxGPerKg, deficitMin: p.deficitMinKcal,
                                   deficitMax: p.deficitMaxKcal, activityFactor: p.activityFactor, diet: p.dietRaw,
                                   timeZoneID: p.timeZoneID, useDeviceTimeZone: p.useDeviceTimeZone, startDate: p.startDate,
                                   lastMedicalCheckIn: p.lastMedicalCheckIn)
        }
        b.weights = fetch(WeightEntry.self, context).map { WeightDTO(date: $0.date, kg: $0.weightKg, note: $0.note, source: $0.source) }
        b.habits = fetch(HabitBlock.self, context).map {
            HabitDTO(id: $0.id, title: $0.title, details: $0.details, kind: $0.kindRaw, start: $0.startMinutes, end: $0.endMinutes,
                     weekdays: $0.weekdaysRaw, notify: $0.notify, isGuardrail: $0.isGuardrail, sortOrder: $0.sortOrder, isActive: $0.isActive)
        }
        b.habitLogs = fetch(HabitLog.self, context).map { HabitLogDTO(habitID: $0.habitID, dateKey: $0.dateKey, status: $0.statusRaw) }
        b.drinks = fetch(DrinkEntry.self, context).map {
            DrinkDTO(date: $0.date, type: $0.typeRaw, count: $0.count, volumeML: $0.volumeML, kcal: $0.kcal, isAlcohol: $0.isAlcohol, note: $0.note)
        }
        b.skincare = fetch(SkincareLog.self, context).map { SkincareDTO(dateKey: $0.dateKey, period: $0.period, steps: $0.completedStepsRaw) }
        b.workouts = fetch(WorkoutSession.self, context).map { s in
            WorkoutDTO(date: s.date, dayType: s.dayTypeRaw, durationMinutes: s.durationMinutes, notes: s.notes,
                       sets: s.orderedSets.map {
                           SetDTO(exerciseID: $0.exerciseID, exerciseName: $0.exerciseName, order: $0.exerciseOrder, setIndex: $0.setIndex,
                                  reps: $0.reps, loadKg: $0.loadKg, minutes: $0.durationMinutes, completed: $0.completed)
                       })
        }
        b.measurements = fetch(BodyMeasurement.self, context).map {
            MeasurementDTO(date: $0.date, waist: $0.waistCm, neck: $0.neckCm, hips: $0.hipsCm, chest: $0.chestCm, thigh: $0.thighCm)
        }
        b.recipes = fetch(CustomRecipe.self, context).map {
            RecipeDTO(title: $0.title, diet: $0.dietRaw, meal: $0.mealTypeRaw, kcal: $0.kcal, protein: $0.proteinG,
                      ingredients: $0.ingredientsRaw, steps: $0.stepsRaw, notes: $0.notes)
        }
        b.favorites = fetch(FavoriteExercise.self, context).filter(\.locked).map(\.exerciseID)
        b.wearables = fetch(WearableMetric.self, context).map {
            WearableDTO(date: $0.date, source: $0.source, recovery: $0.recoveryScore, strain: $0.strain, sleepHours: $0.sleepHours,
                        restingHR: $0.restingHR, hrv: $0.hrvMs, steps: $0.steps, activeKcal: $0.activeKcal)
        }
        return b
    }

    private static func exportDirectory() -> URL {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("IronGlowExports", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    static func writeJSONBackup(context: ModelContext) throws -> URL {
        let data = try encoder.encode(makeBackup(context: context))
        let url = exportDirectory().appendingPathComponent("IronGlow-Backup-\(DateKey.today).json")
        try data.write(to: url, options: .atomic)
        return url
    }

    static func csvEscape(_ s: String) -> String {
        if s.contains(",") || s.contains("\"") || s.contains("\n") {
            return "\"" + s.replacingOccurrences(of: "\"", with: "\"\"") + "\""
        }
        return s
    }

    private static func writeCSV(name: String, header: [String], rows: [[String]]) throws -> URL {
        var text = header.map(csvEscape).joined(separator: ",") + "\n"
        for row in rows { text += row.map(csvEscape).joined(separator: ",") + "\n" }
        let url = exportDirectory().appendingPathComponent("IronGlow-\(name)-\(DateKey.today).csv")
        try text.write(to: url, atomically: true, encoding: .utf8)
        return url
    }

    /// Google-Sheets friendly CSV files.
    static func writeCSVs(context: ModelContext) throws -> [URL] {
        let iso = ISO8601DateFormatter()
        let weights = try writeCSV(name: "Weights", header: ["date", "weight_kg", "note", "source"],
                                   rows: fetch(WeightEntry.self, context).sorted { $0.date < $1.date }
                                    .map { [iso.string(from: $0.date), String(format: "%.2f", $0.weightKg), $0.note, $0.source] })
        let blocks = Dictionary(fetch(HabitBlock.self, context).map { ($0.id, $0.title) }, uniquingKeysWith: { a, _ in a })
        let habits = try writeCSV(name: "Habits", header: ["date", "habit", "status"],
                                  rows: fetch(HabitLog.self, context).sorted { $0.dateKey < $1.dateKey }
                                    .map { [$0.dateKey, blocks[$0.habitID] ?? $0.habitID.uuidString, $0.statusRaw] })
        let drinks = try writeCSV(name: "Drinks", header: ["date", "type", "count", "volume_ml", "kcal_each", "alcohol", "note"],
                                  rows: fetch(DrinkEntry.self, context).sorted { $0.date < $1.date }
                                    .map { [iso.string(from: $0.date), $0.type.label, "\($0.count)", "\($0.volumeML)", "\($0.kcal)", $0.isAlcohol ? "yes" : "no", $0.note] })
        let workouts = try writeCSV(name: "Workouts", header: ["date", "day_type", "exercise", "set", "reps", "load_kg", "minutes", "completed"],
                                    rows: fetch(WorkoutSession.self, context).sorted { $0.date < $1.date }.flatMap { s in
                                        s.orderedSets.map { [iso.string(from: s.date), s.dayTypeRaw, $0.exerciseName, "\($0.setIndex + 1)", "\($0.reps)",
                                                             String(format: "%.1f", $0.loadKg), "\($0.durationMinutes)", $0.completed ? "yes" : "no"] }
                                    })
        let measurements = try writeCSV(name: "Measurements", header: ["date", "waist_cm", "neck_cm", "hips_cm", "chest_cm", "thigh_cm"],
                                        rows: fetch(BodyMeasurement.self, context).sorted { $0.date < $1.date }
                                            .map { [iso.string(from: $0.date), "\($0.waistCm)", "\($0.neckCm)", "\($0.hipsCm)", "\($0.chestCm)", "\($0.thighCm)"] })
        return [weights, habits, drinks, workouts, measurements]
    }

    // MARK: Import

    private static func readData(_ url: URL) throws -> Data {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        guard let data = try? Data(contentsOf: url) else { throw TransferError.unreadable }
        return data
    }

    /// Restores a JSON backup. When `replace` is true existing records are deleted first.
    @discardableResult
    static func importBackup(from url: URL, replace: Bool, context: ModelContext) throws -> String {
        let data = try readData(url)
        let b: BackupFile
        do { b = try decoder.decode(BackupFile.self, from: data) }
        catch { throw TransferError.invalidFormat("not an Iron & Glow JSON backup") }

        if replace {
            try? context.delete(model: WeightEntry.self)
            try? context.delete(model: HabitBlock.self)
            try? context.delete(model: HabitLog.self)
            try? context.delete(model: DrinkEntry.self)
            try? context.delete(model: SkincareLog.self)
            try? context.delete(model: WorkoutSet.self)
            try? context.delete(model: WorkoutSession.self)
            try? context.delete(model: BodyMeasurement.self)
            try? context.delete(model: CustomRecipe.self)
            try? context.delete(model: FavoriteExercise.self)
            try? context.delete(model: WearableMetric.self)
        }

        if let p = b.profile {
            let profile = fetch(UserProfile.self, context).first ?? {
                let np = UserProfile(); context.insert(np); return np
            }()
            profile.age = p.age; profile.sexRaw = p.sex; profile.heightCm = p.heightCm
            profile.startingWeightKg = p.startingWeightKg; profile.targetWeightKg = p.targetWeightKg
            profile.paceMinKgPerWeek = p.paceMin; profile.paceMaxKgPerWeek = p.paceMax
            profile.proteinMinGPerKg = p.proteinMin; profile.proteinMaxGPerKg = p.proteinMax
            profile.deficitMinKcal = p.deficitMin; profile.deficitMaxKcal = p.deficitMax
            profile.activityFactor = p.activityFactor; profile.dietRaw = p.diet
            profile.timeZoneID = p.timeZoneID; profile.useDeviceTimeZone = p.useDeviceTimeZone
            profile.startDate = p.startDate; profile.lastMedicalCheckIn = p.lastMedicalCheckIn
        }

        let existingHabitIDs = Set(fetch(HabitBlock.self, context).map(\.id))
        for h in b.habits where !existingHabitIDs.contains(h.id) {
            let block = HabitBlock(title: h.title, details: h.details, kind: HabitKind(rawValue: h.kind) ?? .custom,
                                   start: h.start, end: h.end, notify: h.notify, isGuardrail: h.isGuardrail, sortOrder: h.sortOrder)
            block.id = h.id
            block.weekdaysRaw = h.weekdays
            block.isActive = h.isActive
            context.insert(block)
        }
        let existingLogs = Set(fetch(HabitLog.self, context).map { "\($0.habitID.uuidString)|\($0.dateKey)" })
        for l in b.habitLogs where !existingLogs.contains("\(l.habitID.uuidString)|\(l.dateKey)") {
            context.insert(HabitLog(habitID: l.habitID, dateKey: l.dateKey, status: HabitStatus(rawValue: l.status) ?? .pending))
        }
        let existingWeights = Set(fetch(WeightEntry.self, context).map(\.date))
        for w in b.weights where !existingWeights.contains(w.date) {
            context.insert(WeightEntry(date: w.date, weightKg: w.kg, note: w.note, source: w.source))
        }
        let existingDrinks = Set(fetch(DrinkEntry.self, context).map(\.date))
        for d in b.drinks where !existingDrinks.contains(d.date) {
            context.insert(DrinkEntry(date: d.date, type: DrinkType(rawValue: d.type) ?? .other, count: d.count,
                                      volumeML: d.volumeML, kcal: d.kcal, isAlcohol: d.isAlcohol, note: d.note))
        }
        let existingSkin = Set(fetch(SkincareLog.self, context).map { "\($0.dateKey)|\($0.period)" })
        for s in b.skincare where !existingSkin.contains("\(s.dateKey)|\(s.period)") {
            let log = SkincareLog(dateKey: s.dateKey, period: s.period)
            log.completedStepsRaw = s.steps
            context.insert(log)
        }
        let existingWorkouts = Set(fetch(WorkoutSession.self, context).map(\.date))
        for w in b.workouts where !existingWorkouts.contains(w.date) {
            let session = WorkoutSession(date: w.date, dayType: WorkoutDayType(rawValue: w.dayType) ?? .strength)
            session.durationMinutes = w.durationMinutes
            session.notes = w.notes
            context.insert(session)
            for s in w.sets {
                let set = WorkoutSet(exerciseID: s.exerciseID, exerciseName: s.exerciseName, exerciseOrder: s.order,
                                     setIndex: s.setIndex, reps: s.reps, loadKg: s.loadKg, durationMinutes: s.minutes)
                set.completed = s.completed
                set.session = session
                context.insert(set)
            }
        }
        let existingMeasurements = Set(fetch(BodyMeasurement.self, context).map(\.date))
        for m in b.measurements where !existingMeasurements.contains(m.date) {
            context.insert(BodyMeasurement(date: m.date, waistCm: m.waist, neckCm: m.neck, hipsCm: m.hips, chestCm: m.chest, thighCm: m.thigh))
        }
        let existingRecipes = Set(fetch(CustomRecipe.self, context).map(\.title))
        for r in b.recipes where !existingRecipes.contains(r.title) {
            context.insert(CustomRecipe(title: r.title, diet: DietPreference(rawValue: r.diet) ?? .nonVeg, mealType: MealType(rawValue: r.meal) ?? .lunch,
                                        kcal: r.kcal, proteinG: r.protein,
                                        ingredients: r.ingredients.components(separatedBy: "\n"),
                                        steps: r.steps.components(separatedBy: "\n"), notes: r.notes))
        }
        let existingFavs = Set(fetch(FavoriteExercise.self, context).map(\.exerciseID))
        for f in b.favorites where !existingFavs.contains(f) { context.insert(FavoriteExercise(exerciseID: f)) }
        let existingWear = Set(fetch(WearableMetric.self, context).map { DateKey.key(for: $0.date) + $0.source })
        for w in b.wearables where !existingWear.contains(DateKey.key(for: w.date) + w.source) {
            let m = WearableMetric(date: w.date, source: w.source)
            m.recoveryScore = w.recovery; m.strain = w.strain; m.sleepHours = w.sleepHours
            m.restingHR = w.restingHR; m.hrvMs = w.hrv; m.steps = w.steps; m.activeKcal = w.activeKcal
            context.insert(m)
        }
        try context.save()
        return "Restored \(b.weights.count) weights, \(b.habitLogs.count) habit logs, \(b.drinks.count) drinks, \(b.workouts.count) workouts."
    }

    /// Imports a weight CSV (columns: date, weight[_kg|_lbs]).
    @discardableResult
    static func importWeightCSV(from url: URL, context: ModelContext) throws -> String {
        let data = try readData(url)
        guard let text = String(data: data, encoding: .utf8) else { throw TransferError.unreadable }
        let rows = CSVParser.parse(text)
        guard let header = rows.first?.map({ $0.lowercased() }) else { throw TransferError.invalidFormat("empty CSV") }
        guard let dateIdx = header.firstIndex(where: { $0.contains("date") }),
              let weightIdx = header.firstIndex(where: { $0.contains("weight") }) else {
            throw TransferError.invalidFormat("expected 'date' and 'weight' columns")
        }
        let isLbs = header[weightIdx].contains("lb")
        let existing = Set(fetch(WeightEntry.self, context).map { DateKey.key(for: $0.date) })
        var count = 0
        for row in rows.dropFirst() where row.count > max(dateIdx, weightIdx) {
            guard let date = FlexibleDate.parse(row[dateIdx]), let value = NumberParse.double(row[weightIdx]), value > 0 else { continue }
            let kg = isLbs ? value / WeightUnit.lbsPerKg : value
            guard kg > 20, kg < 400, !existing.contains(DateKey.key(for: date)) else { continue }
            context.insert(WeightEntry(date: date, weightKg: kg, source: "csv"))
            count += 1
        }
        try context.save()
        return "Imported \(count) weight entries."
    }

    /// Imports WHOOP (physiological_cycles.csv / sleeps.csv) or generic wearable CSV/JSON exports.
    @discardableResult
    static func importWearable(from url: URL, context: ModelContext) throws -> String {
        let data = try readData(url)
        var records: [[String: String]] = []
        if url.pathExtension.lowercased() == "json" {
            let object = try? JSONSerialization.jsonObject(with: data)
            let array: [[String: Any]]
            if let a = object as? [[String: Any]] { array = a }
            else if let dict = object as? [String: Any], let a = (dict["records"] ?? dict["data"] ?? dict["cycles"]) as? [[String: Any]] { array = a }
            else { throw TransferError.invalidFormat("JSON must be an array of daily objects") }
            records = array.map { obj in
                var flat: [String: String] = [:]
                for (k, v) in obj { flat[k.lowercased()] = "\(v)" }
                return flat
            }
        } else {
            guard let text = String(data: data, encoding: .utf8) else { throw TransferError.unreadable }
            let rows = CSVParser.parse(text)
            guard let header = rows.first?.map({ $0.lowercased() }) else { throw TransferError.invalidFormat("empty CSV") }
            records = rows.dropFirst().map { row in
                var dict: [String: String] = [:]
                for (i, key) in header.enumerated() where i < row.count { dict[key] = row[i] }
                return dict
            }
        }
        let source = url.lastPathComponent.lowercased().contains("whoop") || records.first?.keys.contains(where: { $0.contains("recovery") }) == true ? "WHOOP" : "Wearable"

        func value(_ r: [String: String], _ keys: [String]) -> Double? {
            for (k, v) in r where keys.contains(where: { k.contains($0) }) {
                if let d = NumberParse.double(v.replacingOccurrences(of: "%", with: "")) { return d }
            }
            return nil
        }
        func dateValue(_ r: [String: String]) -> Date? {
            let keys = ["cycle start", "date", "day", "start", "sleep onset", "timestamp"]
            for key in keys {
                if let match = r.first(where: { $0.key.contains(key) }), let d = FlexibleDate.parse(match.value) { return d }
            }
            return nil
        }

        var byDay: [String: WearableMetric] = [:]
        for m in fetch(WearableMetric.self, context) where m.source == source { byDay[DateKey.key(for: m.date)] = m }
        var count = 0
        for r in records {
            guard let date = dateValue(r) else { continue }
            let key = DateKey.key(for: date)
            let metric: WearableMetric
            if let existing = byDay[key] {
                metric = existing
            } else {
                metric = WearableMetric(date: DateKey.startOfDay(date), source: source)
                context.insert(metric)
                byDay[key] = metric
            }
            if let v = value(r, ["recovery score", "recovery"]) { metric.recoveryScore = v }
            if let v = value(r, ["day strain", "strain"]) { metric.strain = v }
            if let v = value(r, ["resting heart rate", "resting_hr", "rhr"]) { metric.restingHR = v }
            if let v = value(r, ["heart rate variability", "hrv"]) { metric.hrvMs = v }
            if let v = value(r, ["steps"]) { metric.steps = v }
            if let v = value(r, ["energy burned", "active energy", "calories", "kcal"]) {
                // WHOOP exports energy in calories (kcal); keep as-is.
                metric.activeKcal = v
            }
            if let minutes = value(r, ["asleep duration (min)", "asleep duration", "sleep duration (min)", "total sleep (min)"]) {
                metric.sleepHours = minutes / 60
            } else if let hours = value(r, ["sleep hours", "sleep_hours", "sleephours"]) {
                metric.sleepHours = hours
            }
            count += 1
        }
        try context.save()
        return "Imported \(count) \(source) day records."
    }
}

/// RFC-4180 style CSV parser that handles quoted fields, escaped quotes and CRLF.
enum CSVParser {
    static func parse(_ text: String) -> [[String]] {
        var rows: [[String]] = []
        var row: [String] = []
        var field = ""
        var inQuotes = false
        let chars = Array(text.replacingOccurrences(of: "\r\n", with: "\n"))
        var i = 0
        while i < chars.count {
            let c = chars[i]
            if inQuotes {
                if c == "\"" {
                    if i + 1 < chars.count, chars[i + 1] == "\"" {
                        field.append("\"")
                        i += 1
                    } else {
                        inQuotes = false
                    }
                } else {
                    field.append(c)
                }
            } else {
                switch c {
                case "\"": inQuotes = true
                case ",": row.append(field); field = ""
                case "\n", "\r":
                    row.append(field); field = ""
                    if !(row.count == 1 && row[0].isEmpty) { rows.append(row) }
                    row = []
                default: field.append(c)
                }
            }
            i += 1
        }
        if !field.isEmpty || !row.isEmpty {
            row.append(field)
            rows.append(row)
        }
        return rows.map { $0.map { $0.trimmingCharacters(in: .whitespaces) } }
    }
}

enum FlexibleDate {
    private static let formats = ["yyyy-MM-dd HH:mm:ss", "yyyy-MM-dd'T'HH:mm:ss", "yyyy-MM-dd HH:mm", "yyyy-MM-dd",
                                  "MM/dd/yyyy HH:mm", "MM/dd/yyyy", "dd-MM-yyyy", "yyyy/MM/dd"]
    static func parse(_ raw: String) -> Date? {
        let s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !s.isEmpty else { return nil }
        let iso = ISO8601DateFormatter()
        iso.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let d = iso.date(from: s) { return d }
        iso.formatOptions = [.withInternetDateTime]
        if let d = iso.date(from: s) { return d }
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = AppTimeZone.current
        for format in formats {
            f.dateFormat = format
            if let d = f.date(from: s) { return d }
        }
        return nil
    }
}
