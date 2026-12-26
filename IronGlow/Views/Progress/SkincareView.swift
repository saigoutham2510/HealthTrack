import SwiftUI
import SwiftData

enum SkincareSteps {
    static let am = ["Cleanse", "Moisturize", "SPF 30+"]
    static let pm = ["Cleanse", "Treatment (retinoid/niacinamide)", "Night Moisturizer"]
    static let extraAM = "Vitamin C serum (optional)"
}

struct SkincareView: View {
    @Environment(\.modelContext) private var context
    @Query private var logs: [SkincareLog]
    @Query private var profiles: [UserProfile]
    @State private var reminderMessage: String?

    private var todayKey: String { DateKey.today }
    private var profile: UserProfile? { profiles.first }

    var body: some View {
        List {
            checklist(period: "AM", title: "Morning (08:15–08:25)", steps: SkincareSteps.am + [SkincareSteps.extraAM], required: SkincareSteps.am)
            checklist(period: "PM", title: "Evening (20:30–20:40)", steps: SkincareSteps.pm, required: SkincareSteps.pm)
            streakSection
            medicalSection
        }
        .navigationTitle("Skincare")
    }

    private func log(_ period: String, _ key: String) -> SkincareLog? {
        logs.first { $0.dateKey == key && $0.period == period }
    }

    private func isComplete(_ period: String, _ key: String) -> Bool {
        guard let l = log(period, key) else { return false }
        let required = period == "AM" ? SkincareSteps.am : SkincareSteps.pm
        return Set(required).isSubset(of: l.completedSteps)
    }

    private func checklist(period: String, title: String, steps: [String], required: [String]) -> some View {
        let completed = log(period, todayKey)?.completedSteps ?? []
        return Section {
            ForEach(steps, id: \.self) { step in
                Button {
                    toggle(step, period: period, required: required)
                } label: {
                    HStack {
                        Image(systemName: completed.contains(step) ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(completed.contains(step) ? Color.green : Color.secondary)
                        Text(step).foregroundStyle(Color.primary)
                    }
                }
            }
        } header: {
            HStack {
                Text(title)
                Spacer()
                if Set(required).isSubset(of: completed) { Text("Complete ✓").foregroundStyle(.green) }
            }
        }
    }

    private func toggle(_ step: String, period: String, required: [String]) {
        let entry: SkincareLog
        if let existing = log(period, todayKey) {
            entry = existing
        } else {
            entry = SkincareLog(dateKey: todayKey, period: period)
            context.insert(entry)
        }
        var steps = entry.completedSteps
        if steps.contains(step) { steps.remove(step) } else { steps.insert(step) }
        entry.completedSteps = steps
        try? context.save()
        // Sync with the routine checklist.
        let kind: HabitKind = period == "AM" ? .skincareAM : .skincarePM
        let complete = Set(required).isSubset(of: steps)
        HabitStore.setStatus(complete ? .done : .pending, kind: kind, dateKey: todayKey, context: context)
    }

    private func streak(_ period: String) -> (current: Int, longest: Int) {
        let cal = DateKey.calendar
        let keys = Set(logs.filter { $0.period == period }.map(\.dateKey)).filter { isComplete(period, $0) }
        let dates = keys.compactMap(DateKey.date(from:)).map { cal.startOfDay(for: $0) }.sorted()
        var longest = 0, run = 0
        var prev: Date?
        for d in dates {
            if let p = prev, let next = cal.date(byAdding: .day, value: 1, to: p), cal.isDate(next, inSameDayAs: d) { run += 1 } else { run = 1 }
            longest = max(longest, run)
            prev = d
        }
        var current = 0
        var day = cal.startOfDay(for: .now)
        if !keys.contains(DateKey.key(for: day)) { day = cal.date(byAdding: .day, value: -1, to: day) ?? day }
        while keys.contains(DateKey.key(for: day)) {
            current += 1
            guard let prevDay = cal.date(byAdding: .day, value: -1, to: day) else { break }
            day = prevDay
        }
        return (current, longest)
    }

    private var streakSection: some View {
        let am = streak("AM"), pm = streak("PM")
        let last14 = DateKey.lastDays(14)
        return Section("Streaks") {
            HStack {
                StatTile(title: "AM streak", value: "\(am.current) d", subtitle: "best \(am.longest)", tint: .orange)
                StatTile(title: "PM streak", value: "\(pm.current) d", subtitle: "best \(pm.longest)", tint: .purple)
            }
            .listRowInsets(EdgeInsets())
            .listRowBackground(Color.clear)
            VStack(alignment: .leading, spacing: 6) {
                Text("Last 14 days").font(.caption).foregroundStyle(.secondary)
                ForEach(["AM", "PM"], id: \.self) { period in
                    HStack(spacing: 4) {
                        Text(period).font(.caption2.bold()).frame(width: 24)
                        ForEach(last14, id: \.self) { d in
                            RoundedRectangle(cornerRadius: 3)
                                .fill(isComplete(period, DateKey.key(for: d)) ? Color.green : Color.gray.opacity(0.2))
                                .frame(height: 16)
                        }
                    }
                }
            }
        }
    }

    private var medicalSection: some View {
        let last = profile?.lastMedicalCheckIn
        let interval = profile?.medicalCheckInIntervalDays ?? 90
        let due = last.flatMap { DateKey.calendar.date(byAdding: .day, value: interval, to: $0) }
        let overdue = due.map { $0 < .now } ?? true
        return Section {
            VStack(alignment: .leading, spacing: 6) {
                Label(overdue ? "Medical check-in due" : "Next check-in \(due?.formatted(date: .abbreviated, time: .omitted) ?? "")",
                      systemImage: overdue ? "stethoscope.circle.fill" : "stethoscope")
                    .foregroundStyle(overdue ? Color.red : Color.primary)
                    .font(.headline)
                Text("Baseline labs (CBC, ferritin/iron, vitamin D, B12, thyroid, lipid panel), blood pressure and HbA1c. Hair shedding during weight loss is often linked to low ferritin, protein or rapid loss.")
                    .font(.caption).foregroundStyle(.secondary)
                if let last { Text("Last: \(last.formatted(date: .abbreviated, time: .omitted))").font(.caption) }
            }
            Button {
                profile?.lastMedicalCheckIn = .now
                try? context.save()
                scheduleReminder(days: interval)
            } label: { Label("I completed my check-in today", systemImage: "checkmark.circle") }
            Button {
                scheduleReminder(days: 7)
            } label: { Label("Remind me in 7 days", systemImage: "bell") }
            if let reminderMessage { Text(reminderMessage).font(.caption).foregroundStyle(.green) }
        } header: {
            Text("Medical Check-In")
        } footer: {
            Text("This app is not medical advice. Consult your doctor before major diet or training changes.")
        }
    }

    private func scheduleReminder(days: Int) {
        NotificationManager.shared.cancel(id: NotificationIDs.medical)
        NotificationManager.shared.scheduleOneOff(id: NotificationIDs.medical,
                                                  title: "Medical check-in",
                                                  body: "Time to book baseline labs, BP and A1c.",
                                                  after: TimeInterval(max(days, 1) * 86400))
        reminderMessage = "Reminder set for \(days) days from now."
    }
}
