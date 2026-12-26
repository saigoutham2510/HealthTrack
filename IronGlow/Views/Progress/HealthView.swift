import SwiftUI
import SwiftData
import Charts
import UniformTypeIdentifiers

struct HealthView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WeightEntry.date) private var weights: [WeightEntry]
    @State private var health = HealthKitManager.shared
    @AppStorage("healthKitRequested") private var requested = false
    @State private var importMessage: String?

    var body: some View {
        List {
            if !health.isAvailable {
                Section { Text("Apple Health isn't available on this device.").foregroundStyle(.secondary) }
            } else {
                Section {
                    Button {
                        Task { await health.requestAuthorization() }
                    } label: {
                        Label(requested ? "Re-check Health Permissions" : "Connect Apple Health (read-only)", systemImage: "heart.text.square.fill")
                    }
                    if requested {
                        Button { Task { await health.refresh() } } label: { Label("Refresh", systemImage: "arrow.clockwise") }
                    }
                } footer: {
                    Text("Reads Steps, Active Energy, Sleep Analysis, Resting Heart Rate and Body Mass. Data stays on this iPhone.")
                }

                Section("Today") {
                    metric("Steps", health.stepsToday.map { "\(Int($0))" }, "figure.walk")
                    metric("Active Energy", health.activeKcalToday.map { "\(Int($0)) kcal" }, "flame.fill")
                    metric("Sleep (last night)", health.sleepHoursLastNight.map { String(format: "%.1f h", $0) }, "bed.double.fill")
                    metric("Resting HR", health.restingHR.map { "\(Int($0)) bpm" }, "heart.fill")
                    metric("Body Mass", health.latestBodyMassKg.map { String(format: "%.1f kg", $0) }, "scalemass.fill")
                }

                if !health.weeklySteps.isEmpty {
                    Section("Steps – last 7 days") {
                        Chart {
                            ForEach(health.weeklySteps) { item in
                                BarMark(x: .value("Day", item.date, unit: .day), y: .value("Steps", item.value))
                            }
                            RuleMark(y: .value("Goal", 8000)).foregroundStyle(.green).lineStyle(StrokeStyle(dash: [4]))
                        }
                        .frame(height: 180)
                    }
                }

                if let kg = health.latestBodyMassKg, let date = health.latestBodyMassDate {
                    Section {
                        Button {
                            importBodyMass(kg: kg, date: date)
                        } label: { Label("Add Health body mass to weight log", systemImage: "square.and.arrow.down") }
                        if let importMessage { Text(importMessage).font(.caption).foregroundStyle(.green) }
                    }
                }
            }
            if let error = health.errorMessage {
                Section { Text(error).foregroundStyle(.red).font(.caption) }
            }
        }
        .navigationTitle("Apple Health")
        .overlay { if health.isLoading { ProgressView() } }
        .task { if requested { await health.refresh() } }
    }

    private func metric(_ title: String, _ value: String?, _ symbol: String) -> some View {
        LabeledContent {
            Text(value ?? "—").monospacedDigit()
        } label: {
            Label(title, systemImage: symbol)
        }
    }

    private func importBodyMass(kg: Double, date: Date) {
        let key = DateKey.key(for: date)
        guard !weights.contains(where: { DateKey.key(for: $0.date) == key }) else {
            importMessage = "A weight for that day already exists."
            return
        }
        context.insert(WeightEntry(date: date, weightKg: kg, source: "health"))
        try? context.save()
        importMessage = "Added \(String(format: "%.1f", kg)) kg for \(date.formatted(date: .abbreviated, time: .omitted))."
    }
}

struct WearableImportView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WearableMetric.date, order: .reverse) private var metrics: [WearableMetric]
    @State private var showImporter = false
    @State private var message: String?
    @State private var isError = false

    var body: some View {
        List {
            Section {
                Button { showImporter = true } label: { Label("Import WHOOP / Wearable CSV or JSON", systemImage: "square.and.arrow.down.on.square") }
                if let message {
                    Text(message).font(.caption).foregroundStyle(isError ? Color.red : Color.green)
                }
            } footer: {
                Text("WHOOP: Profile → App Settings → Data Export, then save physiological_cycles.csv or sleeps.csv to Files. Generic CSV/JSON with columns like date, steps, sleep_hours, resting_hr, hrv, recovery also works.")
            }
            if metrics.count > 1 {
                Section("Recovery & Sleep") {
                    Chart {
                        ForEach(metrics.prefix(30)) { m in
                            if let r = m.recoveryScore {
                                LineMark(x: .value("Date", m.date, unit: .day), y: .value("Value", r), series: .value("Metric", "Recovery %"))
                                    .foregroundStyle(by: .value("Metric", "Recovery %"))
                            }
                            if let s = m.sleepHours {
                                LineMark(x: .value("Date", m.date, unit: .day), y: .value("Value", s * 10), series: .value("Metric", "Sleep h ×10"))
                                    .foregroundStyle(by: .value("Metric", "Sleep h ×10"))
                            }
                        }
                    }
                    .frame(height: 180)
                }
            }
            Section("\(metrics.count) days imported") {
                ForEach(metrics.prefix(60)) { m in
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(m.date.formatted(date: .abbreviated, time: .omitted)) · \(m.source)").font(.subheadline)
                        Text(summary(m)).font(.caption).foregroundStyle(.secondary)
                    }
                }
                .onDelete { offsets in
                    let list = Array(metrics.prefix(60))
                    for i in offsets where i < list.count { context.delete(list[i]) }
                    try? context.save()
                }
            }
        }
        .navigationTitle("Wearable Import")
        .fileImporter(isPresented: $showImporter, allowedContentTypes: [.commaSeparatedText, .json, .plainText]) { result in
            switch result {
            case .success(let url):
                do {
                    message = try DataTransfer.importWearable(from: url, context: context)
                    isError = false
                } catch {
                    message = error.localizedDescription
                    isError = true
                }
            case .failure(let error):
                message = error.localizedDescription
                isError = true
            }
        }
    }

    private func summary(_ m: WearableMetric) -> String {
        var parts: [String] = []
        if let v = m.recoveryScore { parts.append("Recovery \(Int(v))%") }
        if let v = m.strain { parts.append(String(format: "Strain %.1f", v)) }
        if let v = m.sleepHours { parts.append(String(format: "Sleep %.1f h", v)) }
        if let v = m.restingHR { parts.append("RHR \(Int(v))") }
        if let v = m.hrvMs { parts.append("HRV \(Int(v)) ms") }
        if let v = m.steps { parts.append("\(Int(v)) steps") }
        if let v = m.activeKcal { parts.append("\(Int(v)) kcal") }
        return parts.isEmpty ? "No recognised metrics" : parts.joined(separator: " · ")
    }
}
