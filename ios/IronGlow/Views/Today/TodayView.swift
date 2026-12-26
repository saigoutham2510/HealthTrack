import SwiftUI
import SwiftData

struct TodayView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @Query private var logs: [HabitLog]
    @Query private var profiles: [UserProfile]
    @State private var showSettings = false
    @State private var expanded: UUID?
    @State private var now = Date()

    private var profile: UserProfile? { profiles.first }
    private var todayKey: String { DateKey.key(for: now) }

    private var analytics: HabitAnalytics {
        HabitAnalytics(blocks: blocks, logs: logs, startDate: profile?.startDate ?? DateKey.daysAgo(7))
    }

    private var todaysBlocks: [HabitBlock] {
        blocks.filter { $0.isScheduled(on: now, calendar: DateKey.calendar) }
            .sorted { $0.startMinutes < $1.startMinutes }
    }

    private var statusIndex: [UUID: HabitStatus] {
        var dict: [UUID: HabitStatus] = [:]
        for log in logs where log.dateKey == todayKey { dict[log.habitID] = log.status }
        return dict
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    header
                    WeightLoggerCard()
                    nextUpCard
                    checklist
                }
                .padding()
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Today")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showSettings = true } label: { Image(systemName: "gearshape.fill") }
                        .accessibilityLabel("Settings")
                }
            }
            .sheet(isPresented: $showSettings) { SettingsView() }
            .onReceive(Timer.publish(every: 60, on: .main, in: .common).autoconnect()) { now = $0 }
        }
    }

    // MARK: Header

    private var header: some View {
        let index = statusIndex
        let total = todaysBlocks.count
        let done = todaysBlocks.filter { index[$0.id] == .done }.count
        let skipped = todaysBlocks.filter { index[$0.id] == .skipped }.count
        let pct = total == 0 ? 0 : Double(done) / Double(total)
        let overall = analytics.overallStreaks()
        return HStack(spacing: 16) {
            ZStack {
                Circle().stroke(Color.accentColor.opacity(0.2), lineWidth: 10)
                Circle().trim(from: 0, to: pct)
                    .stroke(Color.accentColor, style: StrokeStyle(lineWidth: 10, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                    .animation(.easeOut, value: pct)
                Text("\(Int((pct * 100).rounded()))%").font(.headline.monospacedDigit())
            }
            .frame(width: 76, height: 76)
            VStack(alignment: .leading, spacing: 4) {
                Text(now.formatted(.dateTime.weekday(.wide).month().day()))
                    .font(.title3.bold())
                Text("\(done) done · \(skipped) skipped · \(total - done - skipped) pending")
                    .font(.subheadline).foregroundStyle(.secondary)
                Label("Streak \(overall.current) d (best \(overall.longest))", systemImage: "flame.fill")
                    .font(.caption.bold()).foregroundStyle(.orange)
            }
            Spacer(minLength: 0)
        }
        .card()
    }

    // MARK: Next up

    @ViewBuilder
    private var nextUpCard: some View {
        let minutes = TimeFormat.minutes(from: now)
        let index = statusIndex
        if let next = todaysBlocks.first(where: { !$0.isGuardrail && $0.endMinutes >= minutes && index[$0.id] != .done && index[$0.id] != .skipped }) {
            HStack {
                Image(systemName: next.kind.symbol).font(.title2).foregroundStyle(Color.accentColor)
                VStack(alignment: .leading) {
                    Text(next.startMinutes <= minutes ? "Now" : "Up next · \(next.timeRangeText)")
                        .font(.caption).foregroundStyle(.secondary)
                    Text(next.title).font(.headline)
                }
                Spacer()
                Button("Done") { set(.done, next) }.buttonStyle(.borderedProminent)
            }
            .card()
        }
    }

    // MARK: Checklist

    private var checklist: some View {
        let index = statusIndex
        return VStack(alignment: .leading, spacing: 8) {
            Text("Daily Checklist").font(.headline)
            if todaysBlocks.isEmpty {
                Text("No routine blocks scheduled today. Add some in Settings → Routine.")
                    .foregroundStyle(.secondary)
            }
            ForEach(todaysBlocks) { block in
                HabitRow(block: block,
                         status: index[block.id] ?? .pending,
                         streak: analytics.streaks(for: block, now: now).current,
                         isExpanded: expanded == block.id,
                         onToggleExpand: { withAnimation { expanded = expanded == block.id ? nil : block.id } },
                         onSet: { set($0, block) })
            }
        }
        .card()
    }

    private func set(_ status: HabitStatus, _ block: HabitBlock) {
        HabitStore.setStatus(status, habitID: block.id, dateKey: todayKey, context: context)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
    }
}

struct HabitRow: View {
    let block: HabitBlock
    let status: HabitStatus
    let streak: Int
    let isExpanded: Bool
    let onToggleExpand: () -> Void
    let onSet: (HabitStatus) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 12) {
                Button {
                    onSet(status == .done ? .pending : .done)
                } label: {
                    Image(systemName: status == .done ? "checkmark.circle.fill" : (status == .skipped ? "minus.circle.fill" : "circle"))
                        .font(.title2)
                        .foregroundStyle(status == .done ? Color.green : (status == .skipped ? Color.orange : Color.secondary))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(status == .done ? "Mark pending" : "Mark done")

                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 6) {
                        Image(systemName: block.kind.symbol).foregroundStyle(block.isGuardrail ? Color.red : Color.accentColor)
                        Text(block.title)
                            .font(.subheadline.weight(.semibold))
                            .strikethrough(status == .done)
                            .foregroundStyle(status == .skipped ? Color.secondary : Color.primary)
                    }
                    HStack(spacing: 8) {
                        Text(block.isGuardrail ? "All day guardrail" : block.timeRangeText)
                        if streak > 0 { Label("\(streak)", systemImage: "flame.fill").foregroundStyle(.orange) }
                    }
                    .font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Menu {
                    Button { onSet(.done) } label: { Label("Done", systemImage: "checkmark") }
                    Button { onSet(.skipped) } label: { Label("Skip", systemImage: "forward") }
                    Button { onSet(.pending) } label: { Label("Reset to Pending", systemImage: "arrow.uturn.backward") }
                } label: {
                    Image(systemName: "ellipsis.circle").font(.title3).foregroundStyle(.secondary)
                }
            }
            .contentShape(Rectangle())
            .onTapGesture(perform: onToggleExpand)

            if isExpanded {
                Text(block.details).font(.caption).foregroundStyle(.secondary).padding(.leading, 40)
            }
        }
        .padding(.vertical, 6)
    }
}

/// One-field morning weight logger with key stats.
struct WeightLoggerCard: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WeightEntry.date) private var weights: [WeightEntry]
    @Query private var profiles: [UserProfile]
    @AppStorage("weightUnit") private var unitRaw = WeightUnit.kg.rawValue
    @State private var input = ""
    @State private var message: String?
    @FocusState private var focused: Bool

    private var unit: WeightUnit { WeightUnit(rawValue: unitRaw) ?? .kg }
    private var profile: UserProfile? { profiles.first }

    var body: some View {
        let latest = weights.last
        let startKg = profile?.startingWeightKg ?? weights.first?.weightKg ?? 0
        let heightCm = profile?.heightCm ?? 173
        let lost = latest.map { startKg - $0.weightKg } ?? 0
        let lostPct = startKg > 0 ? lost / startKg * 100 : 0
        let rolling = WeightStats.rolling7(weights)
        let weekly = WeightStats.weeklyChange(weights)
        let bmi = latest.flatMap { HealthMath.bmi(weightKg: $0.weightKg, heightCm: heightCm) }

        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Morning Weigh-In").font(.headline)
                Spacer()
                Picker("Unit", selection: $unitRaw) {
                    ForEach(WeightUnit.allCases) { Text($0.rawValue).tag($0.rawValue) }
                }
                .pickerStyle(.segmented)
                .frame(width: 110)
            }
            HStack {
                TextField("Weight in \(unit.rawValue)", text: $input)
                    .keyboardType(.decimalPad)
                    .focused($focused)
                    .textFieldStyle(.roundedBorder)
                    .font(.title3.monospacedDigit())
                Button("Log") { log() }
                    .buttonStyle(.borderedProminent)
                    .disabled(NumberParse.double(input) == nil)
            }
            if let message {
                Text(message).font(.caption).foregroundStyle(message.hasPrefix("⚠️") ? Color.red : Color.green)
            }
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                StatTile(title: "Latest", value: latest.map { unit.format($0.weightKg) } ?? "—",
                         subtitle: latest.map { $0.date.formatted(date: .abbreviated, time: .omitted) })
                StatTile(title: "7-Day Avg", value: rolling.map { unit.format($0) } ?? "—")
                StatTile(title: "Weekly Change",
                         value: weekly.map { String(format: "%+.2f %@", unit.display($0), unit.rawValue) } ?? "—",
                         subtitle: "vs. prior 7 days", tint: (weekly ?? 0) <= 0 ? .green : .red)
                StatTile(title: "BMI", value: bmi.map { String(format: "%.1f", $0) } ?? "—",
                         subtitle: bmi.map(HealthMath.bmiCategory))
                StatTile(title: "Total Lost", value: String(format: "%.1f %@", unit.display(lost), unit.rawValue),
                         subtitle: String(format: "%.1f%% of start", lostPct), tint: lost >= 0 ? .green : .red)
                StatTile(title: "To Target",
                         value: latest.map { unit.format(max($0.weightKg - (profile?.targetWeightKg ?? 75), 0)) } ?? "—",
                         subtitle: "Target \(unit.format(profile?.targetWeightKg ?? 75))")
            }
        }
        .card()
        .toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button("Done") { focused = false }
            }
        }
    }

    private func log() {
        guard let value = NumberParse.double(input) else {
            message = "⚠️ Enter a valid number."
            return
        }
        let kg = unit.toKg(value)
        guard kg >= 25, kg <= 350 else {
            message = "⚠️ That weight looks out of range."
            return
        }
        // Replace an existing entry for today so there is one weigh-in per day.
        let todayKey = DateKey.today
        if let existing = weights.last(where: { DateKey.key(for: $0.date) == todayKey }) {
            existing.weightKg = kg
            existing.date = .now
        } else {
            context.insert(WeightEntry(date: .now, weightKg: kg))
        }
        try? context.save()
        input = ""
        focused = false
        message = "Logged \(unit.format(kg))"
    }
}
