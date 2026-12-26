import SwiftUI
import SwiftData

struct WorkoutsView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]
    @Query private var favorites: [FavoriteExercise]
    @AppStorage("plan_strength") private var strengthPlanRaw = "goblet-squat,push-up,db-row,rdl,farmer-carry"
    @AppStorage("plan_recovery") private var recoveryPlanRaw = "brisk-walk,hip-mobility"
    @State private var dayType: WorkoutDayType = WorkoutsView.defaultDayType()
    @State private var showLogger = false
    @State private var showTimer = false

    static func defaultDayType(_ date: Date = .now) -> WorkoutDayType {
        [2, 4, 6].contains(DateKey.calendar.component(.weekday, from: date)) ? .strength : .recovery
    }

    private var lockedIDs: Set<String> { Set(favorites.filter(\.locked).map(\.exerciseID)) }

    private var plan: [Exercise] {
        let raw = dayType == .strength ? strengthPlanRaw : recoveryPlanRaw
        let ids = raw.split(separator: ",").map(String.init)
        let list = ids.compactMap(ExerciseLibrary.exercise(id:)).filter { $0.dayType == dayType }
        return list.isEmpty ? ExerciseLibrary.shuffle(dayType: dayType, lockedIDs: lockedIDs) : list
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Day", selection: $dayType) {
                        ForEach(WorkoutDayType.allCases) { Text($0.label).tag($0) }
                    }
                    .pickerStyle(.segmented)
                    Text(dayType == .strength
                         ? "Mon/Wed/Fri 07:00–07:35 · Full-body circuit. Progressive overload: +1 rep or a small load jump."
                         : "Tue/Thu/Sat 07:00–07:30 · Zone-2 cardio + mobility.")
                        .font(.caption).foregroundStyle(.secondary)
                }

                Section {
                    ForEach(plan) { ex in
                        ExercisePlanRow(exercise: ex, locked: lockedIDs.contains(ex.id), lastText: lastPerformance(ex.id)) {
                            toggleLock(ex.id)
                        }
                    }
                    Button {
                        shuffle()
                    } label: {
                        Label("Shuffle Workout", systemImage: "shuffle")
                    }
                } header: {
                    Text("Today's Plan")
                } footer: {
                    Text("Tap the lock to keep a favourite exercise when shuffling.")
                }

                Section {
                    Button { showLogger = true } label: {
                        Label("Start & Log Workout", systemImage: "play.circle.fill").font(.headline)
                    }
                    Button { showTimer = true } label: { Label("Rest Timer", systemImage: "timer") }
                    NavigationLink { ExerciseLibraryView() } label: { Label("Exercise Library", systemImage: "books.vertical") }
                }

                Section("History") {
                    if sessions.isEmpty {
                        Text("No workouts logged yet.").foregroundStyle(.secondary)
                    }
                    ForEach(sessions.prefix(30)) { s in
                        NavigationLink { WorkoutDetailView(session: s) } label: {
                            VStack(alignment: .leading) {
                                Text("\(s.dayType.label) · \(s.date.formatted(date: .abbreviated, time: .shortened))").font(.subheadline.bold())
                                Text("\(Set((s.sets ?? []).map(\.exerciseID)).count) exercises · \((s.sets ?? []).filter(\.completed).count) sets · \(Int(s.totalVolumeKg)) kg volume · \(s.durationMinutes) min")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                    .onDelete { offsets in
                        let list = Array(sessions.prefix(30))
                        for i in offsets where i < list.count { context.delete(list[i]) }
                        try? context.save()
                    }
                }
            }
            .navigationTitle("Workouts")
            .fullScreenCover(isPresented: $showLogger) {
                WorkoutLoggerView(dayType: dayType, exercises: plan)
            }
            .sheet(isPresented: $showTimer) {
                RestTimerView().presentationDetents([.medium])
            }
        }
    }

    private func shuffle() {
        let ids = ExerciseLibrary.shuffle(dayType: dayType, lockedIDs: lockedIDs).map(\.id).joined(separator: ",")
        if dayType == .strength { strengthPlanRaw = ids } else { recoveryPlanRaw = ids }
    }

    private func toggleLock(_ id: String) {
        if let fav = favorites.first(where: { $0.exerciseID == id }) {
            context.delete(fav)
        } else {
            context.insert(FavoriteExercise(exerciseID: id))
        }
        try? context.save()
    }

    private func lastPerformance(_ id: String) -> String? {
        for s in sessions {
            let sets = (s.sets ?? []).filter { $0.exerciseID == id && $0.completed }
            guard !sets.isEmpty else { continue }
            if let timed = sets.first(where: { $0.durationMinutes > 0 }) {
                return "Last: \(timed.durationMinutes) min"
            }
            let top = sets.max { ($0.loadKg, $0.reps) < ($1.loadKg, $1.reps) }
            if let top {
                return "Last: \(sets.count)×\(top.reps) @ \(String(format: "%g", top.loadKg)) kg"
            }
        }
        return nil
    }
}

struct ExercisePlanRow: View {
    let exercise: Exercise
    let locked: Bool
    let lastText: String?
    let onToggleLock: () -> Void

    var body: some View {
        HStack {
            NavigationLink { ExerciseDetailView(exercise: exercise) } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Text(exercise.name).font(.subheadline.weight(.semibold))
                    Text("\(exercise.prescription) · \(exercise.style.rawValue)").font(.caption).foregroundStyle(.secondary)
                    if let lastText { Text(lastText).font(.caption2).foregroundStyle(Color.accentColor) }
                }
            }
            Button(action: onToggleLock) {
                Image(systemName: locked ? "lock.fill" : "lock.open").foregroundStyle(locked ? Color.orange : Color.secondary)
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(locked ? "Unlock exercise" : "Lock exercise")
        }
    }
}

struct ExerciseDetailView: View {
    let exercise: Exercise
    var body: some View {
        List {
            Section("Prescription") {
                LabeledContent("Sets × Reps", value: exercise.prescription)
                LabeledContent("Muscles", value: exercise.muscles)
                LabeledContent("Equipment", value: exercise.equipment)
                LabeledContent("Pattern", value: exercise.pattern.capitalized)
            }
            Section(exercise.style.rawValue) { Text(exercise.style.blurb) }
            Section("Coaching Cues") {
                ForEach(exercise.cues, id: \.self) { Label($0, systemImage: "checkmark.seal") }
            }
        }
        .navigationTitle(exercise.name)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ExerciseLibraryView: View {
    @Environment(\.modelContext) private var context
    @Query private var favorites: [FavoriteExercise]
    @State private var search = ""

    var body: some View {
        List {
            ForEach(TrainingStyle.allCases) { style in
                let items = ExerciseLibrary.all.filter {
                    $0.style == style && (search.isEmpty || $0.name.localizedCaseInsensitiveContains(search) || $0.muscles.localizedCaseInsensitiveContains(search))
                }
                if !items.isEmpty {
                    Section {
                        ForEach(items) { ex in
                            ExercisePlanRow(exercise: ex, locked: favorites.contains { $0.exerciseID == ex.id && $0.locked }, lastText: nil) {
                                if let fav = favorites.first(where: { $0.exerciseID == ex.id }) { context.delete(fav) }
                                else { context.insert(FavoriteExercise(exerciseID: ex.id)) }
                                try? context.save()
                            }
                        }
                    } header: {
                        Text(style.rawValue)
                    } footer: {
                        Text(style.blurb)
                    }
                }
            }
        }
        .searchable(text: $search, prompt: "Search exercises or muscles")
        .navigationTitle("Exercise Library")
    }
}

struct WorkoutDetailView: View {
    let session: WorkoutSession
    var body: some View {
        List {
            Section {
                LabeledContent("Type", value: session.dayType.label)
                LabeledContent("Duration", value: "\(session.durationMinutes) min")
                LabeledContent("Volume", value: "\(Int(session.totalVolumeKg)) kg")
                if !session.notes.isEmpty { Text(session.notes) }
            }
            let grouped = Dictionary(grouping: session.orderedSets, by: \.exerciseOrder)
            ForEach(grouped.keys.sorted(), id: \.self) { key in
                let sets = grouped[key] ?? []
                Section(sets.first?.exerciseName ?? "Exercise") {
                    ForEach(sets) { s in
                        HStack {
                            Text("Set \(s.setIndex + 1)")
                            Spacer()
                            Text(s.durationMinutes > 0 ? "\(s.durationMinutes) min" : "\(s.reps) reps @ \(String(format: "%g", s.loadKg)) kg")
                            Image(systemName: s.completed ? "checkmark.circle.fill" : "circle").foregroundStyle(s.completed ? Color.green : Color.secondary)
                        }
                    }
                }
            }
        }
        .navigationTitle(session.date.formatted(date: .abbreviated, time: .omitted))
    }
}
