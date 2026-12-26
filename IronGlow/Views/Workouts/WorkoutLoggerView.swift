import SwiftUI
import SwiftData

struct DraftSet: Identifiable {
    let id = UUID()
    var reps: Int
    var loadKg: Double
    var minutes: Int
    var done = false
}

struct DraftExercise: Identifiable {
    let id = UUID()
    let exercise: Exercise
    var sets: [DraftSet]
    var suggestion: String?
}

struct WorkoutLoggerView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]

    let dayType: WorkoutDayType
    let exercises: [Exercise]

    @State private var drafts: [DraftExercise] = []
    @State private var startedAt = Date()
    @State private var notes = ""
    @State private var showTimer = false
    @State private var confirmDiscard = false
    @AppStorage("defaultRestSeconds") private var defaultRest = 60

    var body: some View {
        NavigationStack {
            List {
                Section {
                    TimelineView(.periodic(from: startedAt, by: 1)) { ctx in
                        let elapsed = Int(ctx.date.timeIntervalSince(startedAt))
                        Label(String(format: "Elapsed %02d:%02d", elapsed / 60, elapsed % 60), systemImage: "stopwatch")
                            .font(.headline.monospacedDigit())
                    }
                }
                ForEach($drafts) { $draft in
                    Section {
                        if let suggestion = draft.suggestion {
                            Label(suggestion, systemImage: "arrow.up.right.circle").font(.caption).foregroundStyle(Color.accentColor)
                        }
                        ForEach($draft.sets) { $set in
                            SetRow(index: (draft.sets.firstIndex { $0.id == set.id } ?? 0) + 1, isTimed: draft.exercise.isTimed, set: $set) {
                                if set.done { showTimer = true }
                            }
                        }
                        .onDelete { draft.sets.remove(atOffsets: $0) }
                        Button {
                            let last = draft.sets.last
                            draft.sets.append(DraftSet(reps: last?.reps ?? draft.exercise.defaultReps,
                                                       loadKg: last?.loadKg ?? 0,
                                                       minutes: last?.minutes ?? draft.exercise.defaultMinutes))
                        } label: { Label("Add Set", systemImage: "plus") }
                    } header: {
                        Text(draft.exercise.name)
                    }
                }
                Section("Notes") {
                    TextField("How did it feel? RPE, pain, energy…", text: $notes, axis: .vertical)
                }
            }
            .navigationTitle(dayType.label)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { confirmDiscard = true }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Finish") { save() }.bold()
                }
                ToolbarItem(placement: .bottomBar) {
                    Button { showTimer = true } label: { Label("Rest Timer", systemImage: "timer") }
                }
            }
            .confirmationDialog("Discard this workout?", isPresented: $confirmDiscard, titleVisibility: .visible) {
                Button("Discard", role: .destructive) { dismiss() }
            }
            .sheet(isPresented: $showTimer) {
                RestTimerView(autoStartSeconds: defaultRest).presentationDetents([.medium])
            }
            .onAppear { if drafts.isEmpty { buildDrafts() } }
        }
    }

    private func buildDrafts() {
        drafts = exercises.map { ex in
            let (reps, load, suggestion) = overloadTarget(for: ex)
            let sets = (0..<max(ex.defaultSets, 1)).map { _ in DraftSet(reps: reps, loadKg: load, minutes: ex.defaultMinutes) }
            return DraftExercise(exercise: ex, sets: sets, suggestion: suggestion)
        }
    }

    /// Progressive overload: +1 rep per session; when reps reach default + 3, add 2.5 kg and reset reps.
    private func overloadTarget(for ex: Exercise) -> (Int, Double, String?) {
        guard !ex.isTimed else {
            for s in sessions {
                if let last = (s.sets ?? []).first(where: { $0.exerciseID == ex.id && $0.completed }) {
                    return (0, 0, "Last time \(last.durationMinutes) min – try +2 min or a slightly faster pace.")
                }
            }
            return (0, 0, nil)
        }
        for s in sessions {
            let sets = (s.sets ?? []).filter { $0.exerciseID == ex.id && $0.completed }
            guard let top = sets.max(by: { ($0.loadKg, $0.reps) < ($1.loadKg, $1.reps) }) else { continue }
            if top.reps >= ex.defaultReps + 3 && top.loadKg > 0 {
                let newLoad = top.loadKg + 2.5
                return (ex.defaultReps, newLoad, "Hit \(top.reps) reps last time → load up to \(String(format: "%g", newLoad)) kg × \(ex.defaultReps).")
            }
            return (top.reps + 1, top.loadKg, "Last: \(top.reps) reps @ \(String(format: "%g", top.loadKg)) kg → aim for \(top.reps + 1).")
        }
        return (ex.defaultReps, 0, "First time – pick a load you could lift 2–3 more reps with.")
    }

    private func save() {
        let session = WorkoutSession(date: startedAt, dayType: dayType)
        session.durationMinutes = max(Int(Date().timeIntervalSince(startedAt) / 60), 1)
        session.notes = notes
        context.insert(session)
        for (order, draft) in drafts.enumerated() {
            for (i, d) in draft.sets.enumerated() {
                let set = WorkoutSet(exerciseID: draft.exercise.id, exerciseName: draft.exercise.name, exerciseOrder: order,
                                     setIndex: i, reps: max(d.reps, 0), loadKg: max(d.loadKg, 0), durationMinutes: max(d.minutes, 0))
                set.completed = d.done
                set.session = session
                context.insert(set)
            }
        }
        try? context.save()
        // Mark today's matching routine block as done.
        let kind: HabitKind = dayType == .strength ? .strength : .recovery
        HabitStore.setStatus(.done, kind: kind, dateKey: DateKey.key(for: startedAt), context: context)
        dismiss()
    }
}

struct SetRow: View {
    let index: Int
    let isTimed: Bool
    @Binding var set: DraftSet
    let onCompleted: () -> Void

    var body: some View {
        HStack(spacing: 10) {
            Text("\(index)").font(.caption.bold()).frame(width: 20)
            if isTimed {
                Stepper("\(set.minutes) min", value: $set.minutes, in: 0...180, step: 5)
            } else {
                Stepper("\(set.reps) reps", value: $set.reps, in: 0...100)
                    .fixedSize()
                TextField("kg", value: $set.loadKg, format: .number.precision(.fractionLength(0...2)))
                    .keyboardType(.decimalPad)
                    .multilineTextAlignment(.trailing)
                    .frame(width: 56)
                    .textFieldStyle(.roundedBorder)
                Text("kg").font(.caption).foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
            Button {
                set.done.toggle()
                if set.done { onCompleted() }
            } label: {
                Image(systemName: set.done ? "checkmark.circle.fill" : "circle")
                    .font(.title3)
                    .foregroundStyle(set.done ? Color.green : Color.secondary)
            }
            .buttonStyle(.borderless)
        }
    }
}

struct RestTimerView: View {
    var autoStartSeconds: Int? = nil
    @AppStorage("defaultRestSeconds") private var defaultRest = 60
    @State private var total = 60
    @State private var endDate: Date?
    @State private var remaining = 0
    @Environment(\.dismiss) private var dismiss

    private let presets = [30, 45, 60, 90, 120, 180]
    private let ticker = Timer.publish(every: 0.25, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(spacing: 20) {
            Text("Rest Timer").font(.headline)
            ZStack {
                Circle().stroke(Color.accentColor.opacity(0.2), lineWidth: 14)
                Circle()
                    .trim(from: 0, to: total > 0 ? CGFloat(remaining) / CGFloat(total) : 0)
                    .stroke(Color.accentColor, style: StrokeStyle(lineWidth: 14, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                    .animation(.linear(duration: 0.25), value: remaining)
                Text(String(format: "%d:%02d", remaining / 60, remaining % 60))
                    .font(.system(size: 44, weight: .bold, design: .rounded).monospacedDigit())
            }
            .frame(width: 180, height: 180)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack {
                    ForEach(presets, id: \.self) { s in
                        Button("\(s)s") { start(s) }
                            .buttonStyle(.bordered)
                            .tint(s == total ? .accentColor : .secondary)
                    }
                }
                .padding(.horizontal)
            }
            HStack(spacing: 16) {
                Button(endDate == nil ? "Start" : "Stop") {
                    if endDate == nil { start(total) } else { stop() }
                }
                .buttonStyle(.borderedProminent)
                Button("+15s") {
                    if let e = endDate { endDate = e.addingTimeInterval(15); total += 15 }
                }
                .buttonStyle(.bordered)
                .disabled(endDate == nil)
                Button("Set as default") { defaultRest = total }
                    .buttonStyle(.bordered)
            }
        }
        .padding()
        .onAppear {
            total = autoStartSeconds ?? defaultRest
            remaining = total
            if let s = autoStartSeconds { start(s) }
        }
        .onReceive(ticker) { now in
            guard let endDate else { return }
            let left = Int(ceil(endDate.timeIntervalSince(now)))
            remaining = max(left, 0)
            if left <= 0 {
                self.endDate = nil
                UINotificationFeedbackGenerator().notificationOccurred(.success)
            }
        }
        .onDisappear { /* keep background notification so you still get pinged */ }
    }

    private func start(_ seconds: Int) {
        total = seconds
        remaining = seconds
        endDate = Date().addingTimeInterval(TimeInterval(seconds))
        NotificationManager.shared.cancel(id: NotificationIDs.restTimer)
        NotificationManager.shared.scheduleOneOff(id: NotificationIDs.restTimer, title: "Rest over 💪", body: "Time for your next set.", after: TimeInterval(seconds))
    }

    private func stop() {
        endDate = nil
        remaining = total
        NotificationManager.shared.cancel(id: NotificationIDs.restTimer)
    }
}
