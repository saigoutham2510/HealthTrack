import SwiftUI
import SwiftData

struct WeeklySummary {
    var weekLabel: String
    var rollingAvgKg: Double?
    var weeklyChangeKg: Double?
    var totalLostKg: Double
    var adherencePct: Int
    var workouts: Int
    var strengthSessions: Int
    var alcoholFreeDays: Int
    var avgWaterML: Int
    var liquidKcal: Int
    var overallStreak: Int
    var bestHabit: String?

    func text(unit: WeightUnit) -> String {
        var lines = ["Iron & Glow – Weekly Summary (\(weekLabel))"]
        if let a = rollingAvgKg { lines.append("• 7-day avg weight: \(unit.format(a))") }
        if let c = weeklyChangeKg { lines.append(String(format: "• Weekly change: %+.2f %@", unit.display(c), unit.rawValue)) }
        lines.append("• Total lost: \(unit.format(totalLostKg))")
        lines.append("• Routine adherence: \(adherencePct)%")
        lines.append("• Workouts: \(workouts) (\(strengthSessions) strength)")
        lines.append("• Alcohol-free days: \(alcoholFreeDays)/7")
        lines.append("• Avg water: \(avgWaterML) mL/day · Liquid kcal: \(liquidKcal)")
        lines.append("• Overall streak: \(overallStreak) days")
        if let bestHabit { lines.append("• Most consistent: \(bestHabit)") }
        return lines.joined(separator: "\n")
    }
}

struct WeeklySummaryView: View {
    @Query(sort: \WeightEntry.date) private var weights: [WeightEntry]
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @Query private var logs: [HabitLog]
    @Query private var drinks: [DrinkEntry]
    @Query private var sessions: [WorkoutSession]
    @Query private var profiles: [UserProfile]
    @AppStorage("weightUnit") private var unitRaw = WeightUnit.kg.rawValue
    @Environment(\.displayScale) private var displayScale
    @State private var rendered: Image?

    private var unit: WeightUnit { WeightUnit(rawValue: unitRaw) ?? .kg }

    private var summary: WeeklySummary {
        let profile = profiles.first
        let days = DateKey.lastDays(7)
        let start = days.first ?? DateKey.daysAgo(6)
        let analytics = HabitAnalytics(blocks: blocks.filter(\.isActive), logs: logs, startDate: profile?.startDate ?? start)
        let series = analytics.completionSeries(days: 7)
        let adherence = series.isEmpty ? 0 : series.map(\.value).reduce(0, +) / Double(series.count)
        let weekDrinks = drinks.filter { $0.date >= start }
        let alcoholDays = Set(weekDrinks.filter(\.isAlcohol).map { DateKey.key(for: $0.date) })
        let water = weekDrinks.filter { $0.type == .water || $0.type == .electrolytes }.reduce(0) { $0 + $1.totalVolumeML }
        let weekSessions = sessions.filter { $0.date >= start }
        let best = blocks.filter(\.isActive).max { analytics.streaks(for: $0).current < analytics.streaks(for: $1).current }
        let startKg = profile?.startingWeightKg ?? weights.first?.weightKg ?? 0
        let label = "\(start.formatted(.dateTime.month(.abbreviated).day()))–\(Date().formatted(.dateTime.month(.abbreviated).day()))"
        return WeeklySummary(weekLabel: label,
                             rollingAvgKg: WeightStats.rolling7(weights),
                             weeklyChangeKg: WeightStats.weeklyChange(weights),
                             totalLostKg: startKg - (weights.last?.weightKg ?? startKg),
                             adherencePct: Int((adherence * 100).rounded()),
                             workouts: weekSessions.count,
                             strengthSessions: weekSessions.filter { $0.dayType == .strength }.count,
                             alcoholFreeDays: 7 - alcoholDays.count,
                             avgWaterML: water / 7,
                             liquidKcal: weekDrinks.filter { $0.type != .water }.reduce(0) { $0 + $1.totalKcal },
                             overallStreak: analytics.overallStreaks().current,
                             bestHabit: best?.title)
    }

    var body: some View {
        let s = summary
        ScrollView {
            VStack(spacing: 16) {
                WeeklySummaryCard(summary: s, unit: unit)
                HStack {
                    ShareLink(item: s.text(unit: unit)) {
                        Label("Share Text", systemImage: "text.alignleft")
                    }
                    .buttonStyle(.bordered)
                    if let rendered {
                        ShareLink(item: rendered, preview: SharePreview("Iron & Glow Weekly Summary", image: rendered)) {
                            Label("Share Image", systemImage: "photo")
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
                Text("Generated on-device. Nothing is uploaded – share it via Messages, Mail, WhatsApp or save to Photos/Files.")
                    .font(.caption).foregroundStyle(.secondary).multilineTextAlignment(.center)
            }
            .padding()
        }
        .navigationTitle("Weekly Summary")
        .onAppear { render(s) }
    }

    @MainActor
    private func render(_ s: WeeklySummary) {
        let renderer = ImageRenderer(content: WeeklySummaryCard(summary: s, unit: unit).frame(width: 360).padding().background(Color.white))
        renderer.scale = displayScale
        if let ui = renderer.uiImage {
            rendered = Image(uiImage: ui)
        }
    }
}

struct WeeklySummaryCard: View {
    let summary: WeeklySummary
    let unit: WeightUnit

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Image(systemName: "flame.fill").foregroundStyle(.orange)
                Text("Iron & Glow").font(.headline)
                Spacer()
                Text(summary.weekLabel).font(.caption).foregroundStyle(.secondary)
            }
            Text("Weekly Progress").font(.title2.bold())
            Grid(alignment: .leading, horizontalSpacing: 12, verticalSpacing: 12) {
                GridRow {
                    cell("7-Day Avg", summary.rollingAvgKg.map { unit.format($0) } ?? "—")
                    cell("Weekly Δ", summary.weeklyChangeKg.map { String(format: "%+.2f %@", unit.display($0), unit.rawValue) } ?? "—")
                }
                GridRow {
                    cell("Total Lost", unit.format(summary.totalLostKg))
                    cell("Adherence", "\(summary.adherencePct)%")
                }
                GridRow {
                    cell("Workouts", "\(summary.workouts) (\(summary.strengthSessions) strength)")
                    cell("Alcohol-Free", "\(summary.alcoholFreeDays)/7 days")
                }
                GridRow {
                    cell("Avg Water", "\(summary.avgWaterML) mL")
                    cell("Streak", "\(summary.overallStreak) days")
                }
            }
            if let best = summary.bestHabit {
                Label("Most consistent: \(best)", systemImage: "star.fill").font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding()
        .background(
            LinearGradient(colors: [Color.orange.opacity(0.18), Color.purple.opacity(0.12)], startPoint: .topLeading, endPoint: .bottomTrailing),
            in: RoundedRectangle(cornerRadius: 20, style: .continuous)
        )
    }

    private func cell(_ title: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption).foregroundStyle(.secondary)
            Text(value).font(.headline).minimumScaleFactor(0.7).lineLimit(1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
