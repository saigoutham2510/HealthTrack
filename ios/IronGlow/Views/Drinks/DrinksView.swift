import SwiftUI
import SwiftData
import Charts

struct DrinksView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \DrinkEntry.date, order: .reverse) private var drinks: [DrinkEntry]
    @Query private var profiles: [UserProfile]
    @AppStorage("waterGoalML") private var waterGoalML = 3000
    @State private var showAdd = false
    @State private var quickType: DrinkType = .water

    private var todayKey: String { DateKey.today }
    private var today: [DrinkEntry] { drinks.filter { DateKey.key(for: $0.date) == todayKey } }

    var body: some View {
        NavigationStack {
            List {
                Section { summary }
                Section("Quick Add") {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(DrinkType.allCases) { type in
                                Button { quickAdd(type) } label: {
                                    VStack(spacing: 4) {
                                        Image(systemName: type.symbol).font(.title3)
                                        Text(type.label).font(.caption2).multilineTextAlignment(.center).lineLimit(2)
                                        Text("\(type.defaultVolumeML) mL").font(.caption2).foregroundStyle(.secondary)
                                    }
                                    .frame(width: 84, height: 84)
                                    .background(type.isAlcoholic ? Color.red.opacity(0.12) : Color.accentColor.opacity(0.12),
                                                in: RoundedRectangle(cornerRadius: 12))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                    Button { showAdd = true } label: { Label("Custom Entry…", systemImage: "square.and.pencil") }
                }
                Section("Last 7 Days") { weeklyChart }
                Section("Today's Log") {
                    if today.isEmpty { Text("Nothing logged yet today.").foregroundStyle(.secondary) }
                    ForEach(today) { DrinkRow(entry: $0) }
                        .onDelete { delete($0, from: today) }
                }
                Section("Earlier") {
                    let earlier = Array(drinks.filter { DateKey.key(for: $0.date) != todayKey }.prefix(40))
                    ForEach(earlier) { DrinkRow(entry: $0, showDate: true) }
                        .onDelete { delete($0, from: earlier) }
                }
            }
            .navigationTitle("Drinks")
            .sheet(isPresented: $showAdd) { AddDrinkSheet() }
        }
    }

    private var summary: some View {
        let waterML = today.filter { $0.type == .water || $0.type == .electrolytes }.reduce(0) { $0 + $1.totalVolumeML }
        let totalCount = today.reduce(0) { $0 + $1.count }
        let kcal = today.reduce(0) { $0 + $1.totalKcal }
        let alcoholToday = today.contains { $0.isAlcohol }
        let streak = DrinkStats.alcoholFreeStreak(drinks, since: profiles.first?.startDate ?? DateKey.daysAgo(7))
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Hydration").font(.caption).foregroundStyle(.secondary)
                    Text("\(waterML) / \(waterGoalML) mL").font(.title3.bold())
                }
                Spacer()
                Stepper("Goal", value: $waterGoalML, in: 1000...6000, step: 250).labelsHidden()
            }
            ProgressView(value: min(Double(waterML) / Double(max(waterGoalML, 1)), 1))
                .tint(.blue)
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                StatTile(title: "Drinks", value: "\(totalCount)")
                StatTile(title: "Liquid kcal", value: "\(kcal)", tint: kcal > 0 ? .orange : .green)
                StatTile(title: "Alcohol-free", value: "\(streak.current) d", subtitle: "best \(streak.longest)", tint: alcoholToday ? .red : .green)
            }
            if alcoholToday {
                Label("Alcohol logged today – guardrail broken. Back on track tomorrow.", systemImage: "exclamationmark.triangle.fill")
                    .font(.caption).foregroundStyle(.red)
            } else {
                Label("Guardrail: Alcohol pause & zero liquid calories.", systemImage: "shield.lefthalf.filled")
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 4)
    }

    private struct DayTypeVolume: Identifiable {
        let id = UUID()
        let day: Date
        let type: String
        let ml: Int
    }

    private var weeklyChart: some View {
        let days = DateKey.lastDays(7)
        var data: [DayTypeVolume] = []
        for day in days {
            let key = DateKey.key(for: day)
            let entries = drinks.filter { DateKey.key(for: $0.date) == key }
            for type in DrinkType.allCases {
                let ml = entries.filter { $0.type == type }.reduce(0) { $0 + $1.totalVolumeML }
                if ml > 0 { data.append(DayTypeVolume(day: day, type: type.label, ml: ml)) }
            }
        }
        return Group {
            if data.isEmpty {
                Text("Log drinks to see your weekly breakdown.").foregroundStyle(.secondary)
            } else {
                Chart(data) { item in
                    BarMark(x: .value("Day", item.day, unit: .day), y: .value("mL", item.ml))
                        .foregroundStyle(by: .value("Type", item.type))
                }
                .chartXAxis {
                    AxisMarks(values: .stride(by: .day)) { _ in
                        AxisValueLabel(format: .dateTime.weekday(.narrow))
                    }
                }
                .chartLegend(position: .bottom, alignment: .leading)
                .frame(height: 220)
            }
        }
    }

    private func quickAdd(_ type: DrinkType) {
        context.insert(DrinkEntry(type: type, count: 1, volumeML: type.defaultVolumeML, kcal: type.defaultKcal, isAlcohol: type.isAlcoholic))
        try? context.save()
        if type == .water {
            // Count morning/afternoon hydration blocks if inside their window.
            let minutes = TimeFormat.minutes(from: .now)
            if let blocks = try? context.fetch(FetchDescriptor<HabitBlock>()) {
                for b in blocks where b.kind == .water && b.isScheduled(on: .now, calendar: DateKey.calendar)
                    && minutes >= b.startMinutes - 30 && minutes <= b.endMinutes + 60 {
                    HabitStore.setStatus(.done, habitID: b.id, dateKey: DateKey.today, context: context)
                }
            }
        }
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
    }

    private func delete(_ offsets: IndexSet, from list: [DrinkEntry]) {
        for i in offsets where i < list.count { context.delete(list[i]) }
        try? context.save()
    }
}

struct DrinkRow: View {
    let entry: DrinkEntry
    var showDate = false
    var body: some View {
        HStack {
            Image(systemName: entry.type.symbol).foregroundStyle(entry.isAlcohol ? Color.red : Color.accentColor).frame(width: 28)
            VStack(alignment: .leading) {
                Text("\(entry.count)× \(entry.type.label)").font(.subheadline)
                Text("\(entry.totalVolumeML) mL · \(entry.totalKcal) kcal\(entry.isAlcohol ? " · alcohol" : "")")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Text(showDate ? entry.date.formatted(date: .abbreviated, time: .shortened) : entry.date.formatted(date: .omitted, time: .shortened))
                .font(.caption).foregroundStyle(.secondary)
        }
    }
}

struct AddDrinkSheet: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var type: DrinkType = .water
    @State private var count = 1
    @State private var volumeText = "500"
    @State private var kcalText = "0"
    @State private var isAlcohol = false
    @State private var date = Date()
    @State private var note = ""

    var body: some View {
        NavigationStack {
            Form {
                Picker("Type", selection: $type) {
                    ForEach(DrinkType.allCases) { Label($0.label, systemImage: $0.symbol).tag($0) }
                }
                Stepper("Count: \(count)", value: $count, in: 1...20)
                HStack {
                    Text("Volume each (mL)")
                    TextField("mL", text: $volumeText).keyboardType(.numberPad).multilineTextAlignment(.trailing)
                }
                HStack {
                    Text("kcal each")
                    TextField("kcal", text: $kcalText).keyboardType(.numberPad).multilineTextAlignment(.trailing)
                }
                Toggle("Contains alcohol", isOn: $isAlcohol)
                DatePicker("Time", selection: $date)
                TextField("Note", text: $note)
            }
            .navigationTitle("Log Drink")
            .navigationBarTitleDisplayMode(.inline)
            .onChange(of: type) { _, t in
                volumeText = "\(t.defaultVolumeML)"
                kcalText = "\(t.defaultKcal)"
                isAlcohol = t.isAlcoholic
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        let volume = min(max(NumberParse.int(volumeText) ?? type.defaultVolumeML, 0), 5000)
                        let kcal = min(max(NumberParse.int(kcalText) ?? type.defaultKcal, 0), 5000)
                        context.insert(DrinkEntry(date: date, type: type, count: count, volumeML: volume, kcal: kcal, isAlcohol: isAlcohol, note: note))
                        try? context.save()
                        dismiss()
                    }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }
}
