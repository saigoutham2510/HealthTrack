import SwiftUI
import SwiftData
import Charts

struct ProgressDashboardView: View {
    @Query(sort: \WeightEntry.date) private var weights: [WeightEntry]
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @Query private var logs: [HabitLog]
    @Query private var profiles: [UserProfile]
    @AppStorage("weightUnit") private var unitRaw = WeightUnit.kg.rawValue
    @State private var range = 30

    private var unit: WeightUnit { WeightUnit(rawValue: unitRaw) ?? .kg }
    private var profile: UserProfile? { profiles.first }
    private var analytics: HabitAnalytics {
        HabitAnalytics(blocks: blocks.filter(\.isActive), logs: logs, startDate: profile?.startDate ?? DateKey.daysAgo(7))
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    weightChartCard
                    milestoneCard
                    adherenceCard
                    weeklyConsistencyCard
                    streaksCard
                    toolsCard
                }
                .padding()
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Progress")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    NavigationLink { WeeklySummaryView() } label: { Image(systemName: "square.and.arrow.up") }
                        .accessibilityLabel("Weekly summary")
                }
            }
        }
    }

    // MARK: Weight chart

    private var weightChartCard: some View {
        let cutoff = DateKey.daysAgo(range)
        let points = WeightStats.points(weights).filter { range == 0 || $0.date >= cutoff }
        let target = profile?.targetWeightKg ?? 75
        let values = points.flatMap { [$0.kg, $0.rollingAvg] }.map(unit.display)
        let minY = (values.min() ?? unit.display(target)) - 1.5
        let maxY = (values.max() ?? unit.display(target)) + 1.5
        return VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Weight Trend").font(.headline)
                Spacer()
                Picker("Range", selection: $range) {
                    Text("30d").tag(30); Text("90d").tag(90); Text("All").tag(0)
                }
                .pickerStyle(.segmented).frame(width: 160)
            }
            if points.isEmpty {
                Text("Log your morning weight on the Today tab to see the chart.").foregroundStyle(.secondary)
            } else {
                Chart {
                    ForEach(points) { p in
                        LineMark(x: .value("Date", p.date, unit: .day), y: .value("Weight", unit.display(p.kg)), series: .value("Series", "Daily"))
                            .foregroundStyle(by: .value("Series", "Daily"))
                            .opacity(0.5)
                        PointMark(x: .value("Date", p.date, unit: .day), y: .value("Weight", unit.display(p.kg)))
                            .foregroundStyle(by: .value("Series", "Daily"))
                            .symbolSize(20)
                        LineMark(x: .value("Date", p.date, unit: .day), y: .value("Weight", unit.display(p.rollingAvg)), series: .value("Series", "7-Day Avg"))
                            .foregroundStyle(by: .value("Series", "7-Day Avg"))
                            .lineStyle(StrokeStyle(lineWidth: 3))
                            .interpolationMethod(.catmullRom)
                    }
                    if unit.display(target) >= minY {
                        RuleMark(y: .value("Target", unit.display(target)))
                            .foregroundStyle(.green)
                            .lineStyle(StrokeStyle(lineWidth: 1, dash: [4]))
                            .annotation(position: .top, alignment: .leading) { Text("Target").font(.caption2).foregroundStyle(.green) }
                    }
                }
                .chartForegroundStyleScale(["Daily": Color.gray, "7-Day Avg": Color.accentColor])
                .chartYScale(domain: minY...maxY)
                .frame(height: 220)
            }
            NavigationLink { WeightHistoryView() } label: {
                Label("Weight history", systemImage: "list.bullet").font(.subheadline)
            }
        }
        .card()
    }

    private var milestoneCard: some View {
        let start = profile?.startingWeightKg ?? 99
        let current = weights.last?.weightKg ?? start
        let target = profile?.targetWeightKg ?? 75
        let m5 = start * 0.95, m10 = start * 0.90
        let progress = start > target ? min(max((start - current) / (start - target), 0), 1) : 0
        let lostPerWeek: Double? = {
            guard let first = weights.first, let last = weights.last, last.date > first.date else { return nil }
            let weeks = last.date.timeIntervalSince(first.date) / (7 * 86400)
            return weeks >= 1 ? (first.weightKg - last.weightKg) / weeks : nil
        }()
        let paceMin = profile?.paceMinKgPerWeek ?? 0.5
        let paceMax = profile?.paceMaxKgPerWeek ?? 1.0
        let weeksLeft = (current - target) / max((paceMin + paceMax) / 2, 0.1)
        return VStack(alignment: .leading, spacing: 10) {
            Text("Milestones").font(.headline)
            ProgressView(value: progress) {
                Text("\(Int(progress * 100))% of the way to \(unit.format(target))").font(.caption)
            }
            HStack {
                milestone("5% loss", value: m5, reached: current <= m5)
                milestone("10% loss", value: m10, reached: current <= m10)
                milestone("Target", value: target, reached: current <= target)
            }
            Text(paceText(paceMin: paceMin, paceMax: paceMax, lostPerWeek: lostPerWeek, weeksLeft: weeksLeft))
                .font(.caption).foregroundStyle(.secondary)
            if let lostPerWeek, lostPerWeek > paceMax + 0.25 {
                Label("Losing faster than 1 kg/week – make sure protein and calories stay above the guardrails.", systemImage: "exclamationmark.triangle")
                    .font(.caption).foregroundStyle(.orange)
            }
        }
        .card()
    }

    private func paceText(paceMin: Double, paceMax: Double, lostPerWeek: Double?, weeksLeft: Double) -> String {
        var text = String(format: "Target pace %.1f–%.1f %@/week", unit.display(paceMin), unit.display(paceMax), unit.rawValue)
        if let lostPerWeek {
            text += String(format: " · your avg %.2f %@/wk", unit.display(lostPerWeek), unit.rawValue)
        }
        if weeksLeft > 0 && weeksLeft.isFinite {
            text += " · ≈ \(Int(weeksLeft.rounded())) weeks to go"
        }
        return text
    }

    private func milestone(_ title: String, value: Double, reached: Bool) -> some View {
        VStack(spacing: 2) {
            Image(systemName: reached ? "checkmark.seal.fill" : "flag").foregroundStyle(reached ? Color.green : Color.secondary)
            Text(title).font(.caption.bold())
            Text(unit.format(value)).font(.caption2).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
    }

    // MARK: Adherence

    private var adherenceCard: some View {
        let series30 = analytics.completionSeries(days: 30)
        let last7 = Array(series30.suffix(7))
        let avg7 = last7.isEmpty ? 0 : last7.map(\.value).reduce(0, +) / Double(last7.count)
        let avg30 = series30.isEmpty ? 0 : series30.map(\.value).reduce(0, +) / Double(series30.count)
        return VStack(alignment: .leading, spacing: 12) {
            Text("Adherence").font(.headline)
            HStack {
                StatTile(title: "7-day", value: "\(Int(avg7 * 100))%")
                StatTile(title: "30-day", value: "\(Int(avg30 * 100))%")
            }
            Text("Last 7 days").font(.caption).foregroundStyle(.secondary)
            HStack(spacing: 6) {
                ForEach(last7) { item in
                    VStack(spacing: 4) {
                        RoundedRectangle(cornerRadius: 6).fill(heatColor(item.value)).frame(height: 36)
                            .overlay(Text("\(Int(item.value * 100))").font(.caption2.bold()).foregroundStyle(.white))
                        Text(item.date.formatted(.dateTime.weekday(.narrow))).font(.caption2).foregroundStyle(.secondary)
                    }
                }
            }
            Text("Last 30 days").font(.caption).foregroundStyle(.secondary)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 4), count: 10), spacing: 4) {
                ForEach(series30) { item in
                    RoundedRectangle(cornerRadius: 4).fill(heatColor(item.value)).aspectRatio(1, contentMode: .fit)
                        .accessibilityLabel("\(item.date.formatted(date: .abbreviated, time: .omitted)): \(Int(item.value * 100)) percent")
                }
            }
            HStack(spacing: 4) {
                Text("Less").font(.caption2)
                ForEach([0.0, 0.25, 0.5, 0.75, 1.0], id: \.self) { v in
                    RoundedRectangle(cornerRadius: 2).fill(heatColor(v)).frame(width: 12, height: 12)
                }
                Text("More").font(.caption2)
            }
            .foregroundStyle(.secondary)
        }
        .card()
    }

    private func heatColor(_ v: Double) -> Color {
        v <= 0 ? Color.gray.opacity(0.2) : Color.green.opacity(0.25 + 0.75 * min(v, 1))
    }

    private struct WeekBar: Identifiable {
        let id = UUID()
        let label: String
        let value: Double
    }

    private var weeklyConsistencyCard: some View {
        let series = analytics.completionSeries(days: 56)
        let weeks: [WeekBar] = stride(from: 0, to: series.count, by: 7).map { start in
            let slice = series[start..<min(start + 7, series.count)]
            let avg = slice.map(\.value).reduce(0, +) / Double(max(slice.count, 1))
            let label = slice.first.map { $0.date.formatted(.dateTime.month(.abbreviated).day()) } ?? ""
            return WeekBar(label: label, value: avg * 100)
        }
        return VStack(alignment: .leading, spacing: 10) {
            Text("Weekly Consistency").font(.headline)
            Chart(weeks) { w in
                BarMark(x: .value("Week", w.label), y: .value("Completion %", w.value))
                    .foregroundStyle(w.value >= 80 ? Color.green : (w.value >= 50 ? Color.orange : Color.red))
                    .annotation(position: .top) { Text("\(Int(w.value))").font(.caption2) }
            }
            .chartYScale(domain: 0...100)
            .frame(height: 180)
        }
        .card()
    }

    private var streaksCard: some View {
        let overall = analytics.overallStreaks()
        return VStack(alignment: .leading, spacing: 8) {
            Text("Streaks").font(.headline)
            HStack {
                StatTile(title: "Overall (≥80% day)", value: "\(overall.current) d", subtitle: "Longest \(overall.longest) d", tint: .orange)
            }
            ForEach(blocks.filter(\.isActive)) { block in
                let s = analytics.streaks(for: block)
                HStack {
                    Image(systemName: block.kind.symbol).foregroundStyle(Color.accentColor).frame(width: 24)
                    Text(block.title).font(.subheadline).lineLimit(1)
                    Spacer()
                    Text("🔥 \(s.current)").font(.caption.bold())
                    Text("best \(s.longest)").font(.caption).foregroundStyle(.secondary)
                }
            }
        }
        .card()
    }

    private var toolsCard: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Tools").font(.headline).padding(.bottom, 4)
            toolLink("Calculators: BMI, Body Measurements, Calories", "function") { CalculatorsView() }
            Divider()
            toolLink("Skincare Tracker & Medical Check-In", "sparkles") { SkincareView() }
            Divider()
            toolLink("Apple Health", "heart.fill") { HealthView() }
            Divider()
            toolLink("WHOOP / Wearable Import", "waveform.path.ecg") { WearableImportView() }
            Divider()
            toolLink("Weekly Summary & Share", "square.and.arrow.up") { WeeklySummaryView() }
        }
        .card()
    }

    private func toolLink<D: View>(_ title: String, _ symbol: String, @ViewBuilder destination: @escaping () -> D) -> some View {
        NavigationLink(destination: destination) {
            HStack {
                Label(title, systemImage: symbol)
                Spacer()
                Image(systemName: "chevron.right").font(.caption).foregroundStyle(.tertiary)
            }
            .padding(.vertical, 6)
        }
        .buttonStyle(.plain)
    }
}

struct WeightHistoryView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WeightEntry.date, order: .reverse) private var weights: [WeightEntry]
    @AppStorage("weightUnit") private var unitRaw = WeightUnit.kg.rawValue
    @State private var showAdd = false
    @State private var newDate = Date()
    @State private var newValue = ""

    private var unit: WeightUnit { WeightUnit(rawValue: unitRaw) ?? .kg }

    var body: some View {
        List {
            Section("Add past entry") {
                DatePicker("Date", selection: $newDate, in: ...Date(), displayedComponents: .date)
                HStack {
                    TextField("Weight (\(unit.rawValue))", text: $newValue).keyboardType(.decimalPad)
                    Button("Add") {
                        guard let v = NumberParse.double(newValue) else { return }
                        let kg = unit.toKg(v)
                        guard kg >= 25, kg <= 350 else { return }
                        context.insert(WeightEntry(date: newDate, weightKg: kg))
                        try? context.save()
                        newValue = ""
                    }
                    .disabled(NumberParse.double(newValue) == nil)
                }
            }
            Section("\(weights.count) entries") {
                ForEach(weights) { w in
                    HStack {
                        Text(w.date.formatted(date: .abbreviated, time: .shortened))
                        Spacer()
                        Text(unit.format(w.weightKg)).monospacedDigit()
                    }
                }
                .onDelete { offsets in
                    for i in offsets where i < weights.count { context.delete(weights[i]) }
                    try? context.save()
                }
            }
        }
        .navigationTitle("Weight History")
    }
}
