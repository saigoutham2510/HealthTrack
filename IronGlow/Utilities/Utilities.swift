import Foundation
import SwiftUI

// MARK: - Date helpers

enum DateKey {
    /// Calendar used across the app. Respects the profile time-zone preference stored in UserDefaults.
    static var calendar: Calendar {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = AppTimeZone.current
        cal.firstWeekday = 2 // Monday
        return cal
    }

    private static func formatter() -> DateFormatter {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = AppTimeZone.current
        f.dateFormat = "yyyy-MM-dd"
        return f
    }

    /// `YYYY-MM-DD` string for a date.
    static func key(for date: Date) -> String {
        formatter().string(from: date)
    }

    static func date(from key: String) -> Date? {
        formatter().date(from: key)
    }

    static var today: String { key(for: .now) }

    static func startOfDay(_ date: Date) -> Date { calendar.startOfDay(for: date) }

    static func daysAgo(_ n: Int, from date: Date = .now) -> Date {
        calendar.date(byAdding: .day, value: -n, to: startOfDay(date)) ?? date
    }

    /// Returns last `count` day starts, oldest first, ending today.
    static func lastDays(_ count: Int, endingAt end: Date = .now) -> [Date] {
        guard count > 0 else { return [] }
        return (0..<count).reversed().map { daysAgo($0, from: end) }
    }
}

enum AppTimeZone {
    static let useDeviceKey = "useDeviceTimeZone"
    static let identifierKey = "timeZoneIdentifier"

    static var current: TimeZone {
        let defaults = UserDefaults.standard
        let useDevice = defaults.object(forKey: useDeviceKey) as? Bool ?? true
        if !useDevice, let id = defaults.string(forKey: identifierKey), let tz = TimeZone(identifier: id) {
            return tz
        }
        return .current
    }
}

enum TimeFormat {
    static func text(_ minutes: Int) -> String {
        let m = ((minutes % 1440) + 1440) % 1440
        return String(format: "%02d:%02d", m / 60, m % 60)
    }

    static func date(fromMinutes minutes: Int) -> Date {
        DateKey.calendar.date(byAdding: .minute, value: minutes, to: DateKey.startOfDay(.now)) ?? .now
    }

    static func minutes(from date: Date) -> Int {
        let comps = DateKey.calendar.dateComponents([.hour, .minute], from: date)
        return (comps.hour ?? 0) * 60 + (comps.minute ?? 0)
    }
}

// MARK: - Units

enum WeightUnit: String, CaseIterable, Identifiable {
    case kg, lbs
    var id: String { rawValue }
    static let lbsPerKg = 2.2046226218

    func display(_ kg: Double) -> Double { self == .kg ? kg : kg * Self.lbsPerKg }
    func toKg(_ value: Double) -> Double { self == .kg ? value : value / Self.lbsPerKg }
    func format(_ kg: Double, digits: Int = 1) -> String {
        String(format: "%.\(digits)f %@", display(kg), rawValue)
    }
}

enum AppTheme: String, CaseIterable, Identifiable {
    case system, light, dark
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
    var colorScheme: ColorScheme? {
        switch self {
        case .system: return nil
        case .light: return .light
        case .dark: return .dark
        }
    }
}

/// Lenient numeric parsing for user input (accepts "," decimal separator). Never force-unwraps.
enum NumberParse {
    static func double(_ text: String) -> Double? {
        let cleaned = text.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: ",", with: ".")
        guard !cleaned.isEmpty, let v = Double(cleaned), v.isFinite else { return nil }
        return v
    }
    static func int(_ text: String) -> Int? {
        guard let d = double(text) else { return nil }
        guard d >= Double(Int.min), d <= Double(Int.max) else { return nil }
        return Int(d.rounded())
    }
}

// MARK: - Theme colors

extension Color {
    static let glow = Color("AccentColor")
    static let iron = Color(red: 0.28, green: 0.30, blue: 0.40)
}

struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

extension View {
    func card() -> some View { modifier(CardStyle()) }
}

struct StatTile: View {
    let title: String
    let value: String
    var subtitle: String? = nil
    var tint: Color = .accentColor

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(.secondary)
            Text(value).font(.title3.bold()).foregroundStyle(tint).minimumScaleFactor(0.6).lineLimit(1)
            if let subtitle {
                Text(subtitle).font(.caption2).foregroundStyle(.secondary).lineLimit(2)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}
