import SwiftUI
import SwiftData
import UniformTypeIdentifiers

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.modelContext) private var context
    @Query private var profiles: [UserProfile]
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @AppStorage("appTheme") private var appTheme = AppTheme.system.rawValue
    @AppStorage("weightUnit") private var unitRaw = WeightUnit.kg.rawValue
    @AppStorage(NotificationManager.enabledKey) private var notificationsEnabled = true
    @AppStorage(AppTimeZone.useDeviceKey) private var useDeviceTZ = true
    @AppStorage(AppTimeZone.identifierKey) private var tzIdentifier = "America/Chicago"
    @State private var permissionText = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Appearance") {
                    Picker("Theme", selection: $appTheme) {
                        ForEach(AppTheme.allCases) { Text($0.label).tag($0.rawValue) }
                    }
                    .pickerStyle(.segmented)
                    Picker("Weight unit", selection: $unitRaw) {
                        ForEach(WeightUnit.allCases) { Text($0.rawValue).tag($0.rawValue) }
                    }
                    .pickerStyle(.segmented)
                }

                Section {
                    if let profile = profiles.first {
                        NavigationLink { ProfileEditor(profile: profile) } label: {
                            LabeledContent("Profile", value: "\(profile.age) y · \(profile.sex.label) · \(Int(profile.heightCm)) cm")
                        }
                    }
                    NavigationLink { RoutineEditorView() } label: {
                        LabeledContent("Routine blocks", value: "\(blocks.filter(\.isActive).count) active")
                    }
                } header: { Text("You") }

                Section {
                    Toggle("Use device time zone", isOn: $useDeviceTZ)
                    if !useDeviceTZ {
                        Picker("Time zone", selection: $tzIdentifier) {
                            ForEach(["America/Chicago", "America/New_York", "America/Denver", "America/Los_Angeles", "Asia/Kolkata", "Europe/London", "UTC"], id: \.self) {
                                Text($0).tag($0)
                            }
                        }
                    }
                } header: {
                    Text("Time Zone")
                } footer: {
                    Text("Used for daily YYYY-MM-DD tracking. Reference: America/Chicago.")
                }

                Section {
                    Toggle("Routine reminders", isOn: $notificationsEnabled)
                        .onChange(of: notificationsEnabled) { _, _ in NotificationManager.shared.reschedule(blocks: blocks) }
                    Button("Request Permission / Re-schedule") {
                        Task {
                            await NotificationManager.shared.requestAuthorization()
                            NotificationManager.shared.reschedule(blocks: blocks)
                            await updatePermissionText()
                        }
                    }
                    if !permissionText.isEmpty {
                        Text(permissionText).font(.caption).foregroundStyle(.secondary)
                    }
                } header: {
                    Text("Notifications")
                } footer: {
                    Text("Alerts 5 minutes before and at the start of each block, with Mark Done and Snooze actions.")
                }

                Section("Data (100% on-device)") {
                    NavigationLink { DataManagementView() } label: { Label("Export & Import", systemImage: "externaldrive") }
                    NavigationLink { HealthView() } label: { Label("Apple Health", systemImage: "heart.fill") }
                }

                Section("About") {
                    LabeledContent("Version", value: Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0")
                    Text("No account, no backend, no cloud sync. Your data lives only in this app's local SwiftData store and the backups you export.")
                        .font(.caption).foregroundStyle(.secondary)
                    Text("Not medical advice. Consult a healthcare professional before changing diet or exercise.")
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } }
            }
            .task { await updatePermissionText() }
            .onChange(of: useDeviceTZ) { _, newValue in
                profiles.first?.useDeviceTimeZone = newValue
                NotificationManager.shared.reschedule(blocks: blocks)
            }
            .onChange(of: tzIdentifier) { _, newValue in
                profiles.first?.timeZoneID = newValue
            }
        }
    }

    private func updatePermissionText() async {
        let status = await NotificationManager.shared.authorizationStatus()
        switch status {
        case .authorized, .provisional, .ephemeral: permissionText = "Notifications allowed."
        case .denied: permissionText = "Notifications are off. Enable them in iOS Settings → Iron & Glow."
        case .notDetermined: permissionText = "Permission not requested yet."
        @unknown default: permissionText = ""
        }
    }
}

struct ProfileEditor: View {
    @Bindable var profile: UserProfile
    @Environment(\.modelContext) private var context

    var body: some View {
        Form {
            Section("Baseline") {
                Stepper("Age: \(profile.age)", value: $profile.age, in: 14...100)
                Picker("Sex", selection: Binding(get: { profile.sex }, set: { profile.sex = $0 })) {
                    ForEach(Sex.allCases) { Text($0.label).tag($0) }
                }
                decimalRow("Height (cm)", value: $profile.heightCm, range: 100...230)
                decimalRow("Starting weight (kg)", value: $profile.startingWeightKg, range: 30...350)
                decimalRow("Target weight (kg)", value: $profile.targetWeightKg, range: 30...350)
                DatePicker("Start date", selection: $profile.startDate, displayedComponents: .date)
            }
            Section("Pace & Nutrition") {
                decimalRow("Min pace (kg/week)", value: $profile.paceMinKgPerWeek, range: 0.1...1.5)
                decimalRow("Max pace (kg/week)", value: $profile.paceMaxKgPerWeek, range: 0.1...1.5)
                decimalRow("Protein min (g/kg)", value: $profile.proteinMinGPerKg, range: 0.8...3)
                decimalRow("Protein max (g/kg)", value: $profile.proteinMaxGPerKg, range: 0.8...3)
                Stepper("Deficit min: \(profile.deficitMinKcal) kcal", value: $profile.deficitMinKcal, in: 100...1000, step: 50)
                Stepper("Deficit max: \(profile.deficitMaxKcal) kcal", value: $profile.deficitMaxKcal, in: 100...1000, step: 50)
                Picker("Activity", selection: $profile.activityFactor) {
                    Text("Sedentary (1.2)").tag(1.2)
                    Text("Light (1.375)").tag(1.375)
                    Text("Moderate (1.55)").tag(1.55)
                    Text("Very active (1.725)").tag(1.725)
                }
            }
            Section("Diet") {
                Picker("Preference", selection: Binding(get: { profile.diet }, set: { profile.diet = $0 })) {
                    ForEach(DietPreference.allCases) { Text($0.label).tag($0) }
                }
            }
            Section("Medical") {
                Stepper("Check-in every \(profile.medicalCheckInIntervalDays) days", value: $profile.medicalCheckInIntervalDays, in: 30...365, step: 15)
            }
            if let bmi = HealthMath.bmi(weightKg: profile.targetWeightKg, heightCm: profile.heightCm) {
                Section {
                    Text(String(format: "Target BMI: %.1f (%@). Healthy range for your height: %.0f–%.0f kg.",
                                bmi, HealthMath.bmiCategory(bmi),
                                HealthMath.healthyWeightRange(heightCm: profile.heightCm).lowerBound,
                                HealthMath.healthyWeightRange(heightCm: profile.heightCm).upperBound))
                        .font(.caption)
                }
            }
        }
        .navigationTitle("Profile")
        .onDisappear {
            if profile.paceMaxKgPerWeek < profile.paceMinKgPerWeek { profile.paceMaxKgPerWeek = profile.paceMinKgPerWeek }
            if profile.proteinMaxGPerKg < profile.proteinMinGPerKg { profile.proteinMaxGPerKg = profile.proteinMinGPerKg }
            if profile.deficitMaxKcal < profile.deficitMinKcal { profile.deficitMaxKcal = profile.deficitMinKcal }
            try? context.save()
        }
    }

    private func decimalRow(_ title: String, value: Binding<Double>, range: ClosedRange<Double>) -> some View {
        HStack {
            Text(title)
            Spacer()
            TextField(title, value: Binding(get: { value.wrappedValue },
                                            set: { value.wrappedValue = min(max($0, range.lowerBound), range.upperBound) }),
                      format: .number.precision(.fractionLength(0...2)))
                .keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing)
                .frame(maxWidth: 90)
        }
    }
}

struct RoutineEditorView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @State private var confirmReset = false
    @State private var editing: HabitBlock?

    var body: some View {
        List {
            ForEach(blocks) { block in
                Button { editing = block } label: {
                    HStack {
                        Image(systemName: block.kind.symbol).foregroundStyle(block.isActive ? Color.accentColor : Color.secondary).frame(width: 26)
                        VStack(alignment: .leading) {
                            Text(block.title).foregroundStyle(block.isActive ? Color.primary : Color.secondary)
                            Text("\(block.daysText) · \(block.timeRangeText)\(block.notify ? " · 🔔" : "")")
                                .font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
            }
            .onDelete { offsets in
                for i in offsets where i < blocks.count { context.delete(blocks[i]) }
                try? context.save()
                NotificationManager.shared.reschedule(blocks: blocks)
            }
            .onMove { from, to in
                var ordered = blocks
                ordered.move(fromOffsets: from, toOffset: to)
                for (i, b) in ordered.enumerated() { b.sortOrder = i }
                try? context.save()
            }
            Section {
                Button("Reset to default routine", role: .destructive) { confirmReset = true }
            }
        }
        .navigationTitle("Routine")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    let block = HabitBlock(title: "New Habit", details: "", kind: .custom, start: 9 * 60, end: 9 * 60 + 15,
                                           sortOrder: (blocks.map(\.sortOrder).max() ?? 0) + 1)
                    context.insert(block)
                    try? context.save()
                    editing = block
                } label: { Image(systemName: "plus") }
            }
            ToolbarItem(placement: .topBarLeading) { EditButton() }
        }
        .sheet(item: $editing, onDismiss: {
            try? context.save()
            NotificationManager.shared.reschedule(blocks: blocks)
        }) { block in
            HabitBlockEditor(block: block)
        }
        .confirmationDialog("Replace all routine blocks with the defaults? Past completion history for removed blocks will no longer appear.",
                            isPresented: $confirmReset, titleVisibility: .visible) {
            Button("Reset", role: .destructive) {
                SeedData.resetRoutine(context: context)
                NotificationManager.shared.reschedule(blocks: (try? context.fetch(FetchDescriptor<HabitBlock>())) ?? [])
            }
        }
    }
}

struct HabitBlockEditor: View {
    @Bindable var block: HabitBlock
    @Environment(\.dismiss) private var dismiss

    private var startBinding: Binding<Date> {
        Binding(get: { TimeFormat.date(fromMinutes: block.startMinutes) },
                set: {
                    let duration = max(block.endMinutes - block.startMinutes, 5)
                    block.startMinutes = TimeFormat.minutes(from: $0)
                    block.endMinutes = min(block.startMinutes + duration, 1439)
                })
    }
    private var endBinding: Binding<Date> {
        Binding(get: { TimeFormat.date(fromMinutes: block.endMinutes) },
                set: { block.endMinutes = max(TimeFormat.minutes(from: $0), block.startMinutes) })
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Habit") {
                    TextField("Title", text: $block.title)
                    TextField("Details", text: $block.details, axis: .vertical)
                    Picker("Type", selection: Binding(get: { block.kind }, set: { block.kind = $0 })) {
                        ForEach(HabitKind.allCases) { Label($0.label, systemImage: $0.symbol).tag($0) }
                    }
                    Toggle("Active", isOn: $block.isActive)
                    Toggle("Guardrail (all-day rule)", isOn: $block.isGuardrail)
                }
                Section("Schedule") {
                    DatePicker("Start", selection: startBinding, displayedComponents: .hourAndMinute)
                    DatePicker("End", selection: endBinding, displayedComponents: .hourAndMinute)
                    WeekdayPicker(weekdays: Binding(get: { block.weekdays }, set: { block.weekdays = $0 }))
                    Toggle("Notify (5 min before + at start)", isOn: $block.notify)
                }
            }
            .navigationTitle("Edit Block")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } }
            }
        }
    }
}

struct WeekdayPicker: View {
    @Binding var weekdays: [Int]
    var body: some View {
        let symbols = Calendar.current.veryShortWeekdaySymbols
        // Display Monday-first.
        let order = [2, 3, 4, 5, 6, 7, 1]
        VStack(alignment: .leading, spacing: 6) {
            Text(weekdays.isEmpty || weekdays.count == 7 ? "Every day" : "Selected days").font(.caption).foregroundStyle(.secondary)
            HStack {
                ForEach(order, id: \.self) { day in
                    let on = weekdays.isEmpty || weekdays.contains(day)
                    Button {
                        var set = Set(weekdays.isEmpty ? Array(1...7) : weekdays)
                        if set.contains(day) { set.remove(day) } else { set.insert(day) }
                        weekdays = set.count == 7 ? [] : Array(set).sorted()
                    } label: {
                        Text(symbols.indices.contains(day - 1) ? symbols[day - 1] : "?")
                            .font(.caption.bold())
                            .frame(width: 32, height: 32)
                            .background(on ? Color.accentColor : Color(.tertiarySystemFill), in: Circle())
                            .foregroundStyle(on ? Color.white : Color.primary)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

struct DataManagementView: View {
    @Environment(\.modelContext) private var context
    @State private var jsonURL: URL?
    @State private var csvURLs: [URL] = []
    @State private var importKind: ImportKind?
    @State private var showImporter = false
    @State private var replaceOnImport = false
    @State private var message: String?
    @State private var isError = false

    enum ImportKind { case backup, weightCSV, wearable }

    var body: some View {
        Form {
            Section {
                if let jsonURL {
                    ShareLink(item: jsonURL) { Label("Share JSON Backup", systemImage: "doc.badge.arrow.up") }
                }
                ForEach(csvURLs, id: \.self) { url in
                    ShareLink(item: url) { Label(url.lastPathComponent, systemImage: "tablecells") }
                }
                Button { prepareExports() } label: { Label("Regenerate Export Files", systemImage: "arrow.clockwise") }
            } header: {
                Text("Export")
            } footer: {
                Text("Save to Files, AirDrop or email yourself. CSVs open directly in Google Sheets / Excel.")
            }

            Section {
                Toggle("Replace existing data on restore", isOn: $replaceOnImport)
                Button { importKind = .backup; showImporter = true } label: { Label("Restore JSON Backup", systemImage: "arrow.down.doc") }
                Button { importKind = .weightCSV; showImporter = true } label: { Label("Import Weight CSV (date, weight_kg)", systemImage: "scalemass") }
                Button { importKind = .wearable; showImporter = true } label: { Label("Import WHOOP / Wearable File", systemImage: "waveform.path.ecg") }
            } header: {
                Text("Import")
            } footer: {
                Text("Restoring merges by default (duplicates are skipped).")
            }

            if let message {
                Section { Text(message).foregroundStyle(isError ? Color.red : Color.green) }
            }
        }
        .navigationTitle("Export & Import")
        .onAppear { prepareExports() }
        .fileImporter(isPresented: $showImporter, allowedContentTypes: allowedTypes) { result in
            handleImport(result)
        }
    }

    private var allowedTypes: [UTType] {
        switch importKind {
        case .backup: return [.json]
        case .weightCSV: return [.commaSeparatedText, .plainText]
        case .wearable, .none: return [.commaSeparatedText, .json, .plainText]
        }
    }

    private func prepareExports() {
        do {
            jsonURL = try DataTransfer.writeJSONBackup(context: context)
            csvURLs = try DataTransfer.writeCSVs(context: context)
        } catch {
            message = "Export failed: \(error.localizedDescription)"
            isError = true
        }
    }

    private func handleImport(_ result: Result<URL, Error>) {
        switch result {
        case .success(let url):
            do {
                switch importKind {
                case .backup: message = try DataTransfer.importBackup(from: url, replace: replaceOnImport, context: context)
                case .weightCSV: message = try DataTransfer.importWeightCSV(from: url, context: context)
                case .wearable, .none: message = try DataTransfer.importWearable(from: url, context: context)
                }
                isError = false
                if importKind == .backup {
                    NotificationManager.shared.reschedule(blocks: (try? context.fetch(FetchDescriptor<HabitBlock>())) ?? [])
                }
                prepareExports()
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
