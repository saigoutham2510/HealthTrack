import Foundation
import SwiftData
import UserNotifications

@MainActor
enum HabitStore {
    static func log(for habitID: UUID, dateKey: String, context: ModelContext) -> HabitLog? {
        let descriptor = FetchDescriptor<HabitLog>(predicate: #Predicate { $0.habitID == habitID && $0.dateKey == dateKey })
        return try? context.fetch(descriptor).first
    }

    static func setStatus(_ status: HabitStatus, habitID: UUID, dateKey: String, context: ModelContext) {
        if let existing = log(for: habitID, dateKey: dateKey, context: context) {
            existing.status = status
        } else {
            context.insert(HabitLog(habitID: habitID, dateKey: dateKey, status: status))
        }
        try? context.save()
    }

    /// Marks the first active habit of a kind (e.g. skincare) for a date.
    static func setStatus(_ status: HabitStatus, kind: HabitKind, dateKey: String, context: ModelContext) {
        let raw = kind.rawValue
        let descriptor = FetchDescriptor<HabitBlock>(predicate: #Predicate { $0.kindRaw == raw && $0.isActive })
        guard let blocks = try? context.fetch(descriptor) else { return }
        for block in blocks {
            setStatus(status, habitID: block.id, dateKey: dateKey, context: context)
        }
    }
}

enum NotificationIDs {
    static let habitCategory = "HABIT_REMINDER"
    static let markDone = "MARK_DONE"
    static let snooze = "SNOOZE"
    static let habitPrefix = "habit-"
    static let restTimer = "rest-timer"
    static let medical = "medical-checkin"
}

final class NotificationManager: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationManager()
    static let enabledKey = "notificationsEnabled"
    static let preAlertMinutes = 5
    static let snoozeMinutes = 10

    private let center = UNUserNotificationCenter.current()

    func configure() {
        center.delegate = self
        let done = UNNotificationAction(identifier: NotificationIDs.markDone, title: "Mark Done", options: [])
        let snooze = UNNotificationAction(identifier: NotificationIDs.snooze, title: "Snooze \(Self.snoozeMinutes) min", options: [])
        let category = UNNotificationCategory(identifier: NotificationIDs.habitCategory, actions: [done, snooze],
                                              intentIdentifiers: [], options: [.customDismissAction])
        center.setNotificationCategories([category])
    }

    @discardableResult
    func requestAuthorization() async -> Bool {
        do {
            return try await center.requestAuthorization(options: [.alert, .sound, .badge])
        } catch {
            return false
        }
    }

    func authorizationStatus() async -> UNAuthorizationStatus {
        await center.notificationSettings().authorizationStatus
    }

    struct BlockSnapshot: Sendable {
        let id: UUID
        let title: String
        let details: String
        let start: Int
        let end: Int
        let weekdays: [Int]
        let notify: Bool
        let active: Bool
    }

    @MainActor
    func reschedule(blocks: [HabitBlock]) {
        let enabled = UserDefaults.standard.object(forKey: Self.enabledKey) as? Bool ?? true
        let snapshots = blocks.map {
            BlockSnapshot(id: $0.id, title: $0.title, details: $0.details, start: $0.startMinutes, end: $0.endMinutes,
                          weekdays: $0.isDaily ? [] : $0.weekdays, notify: $0.notify, active: $0.isActive)
        }
        Task { await self.reschedule(snapshots: snapshots, enabled: enabled) }
    }

    func reschedule(snapshots: [BlockSnapshot], enabled: Bool) async {
        let pending = await center.pendingNotificationRequests()
        let ids = pending.map(\.identifier).filter { $0.hasPrefix(NotificationIDs.habitPrefix) }
        center.removePendingNotificationRequests(withIdentifiers: ids)
        guard enabled else { return }

        for block in snapshots where block.notify && block.active {
            let days: [Int?] = block.weekdays.isEmpty ? [nil] : block.weekdays.map { Optional($0) }
            for weekday in days {
                let suffix = weekday.map { "-w\($0)" } ?? "-daily"
                // 5-minute heads-up
                let preMinutes = block.start - Self.preAlertMinutes
                var preWeekday = weekday
                var preTime = preMinutes
                if preMinutes < 0 {
                    preTime = preMinutes + 1440
                    preWeekday = weekday.map { $0 == 1 ? 7 : $0 - 1 }
                }
                await add(id: "\(NotificationIDs.habitPrefix)\(block.id.uuidString)\(suffix)-pre",
                          title: "In \(Self.preAlertMinutes) min: \(block.title)",
                          body: "\(TimeFormat.text(block.start))–\(TimeFormat.text(block.end)) · \(block.details)",
                          habitID: block.id, minutes: preTime, weekday: preWeekday)
                // Start-time alert
                await add(id: "\(NotificationIDs.habitPrefix)\(block.id.uuidString)\(suffix)-start",
                          title: block.title,
                          body: "Starting now. \(block.details)",
                          habitID: block.id, minutes: block.start, weekday: weekday)
            }
        }
    }

    private func add(id: String, title: String, body: String, habitID: UUID, minutes: Int, weekday: Int?) async {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        content.categoryIdentifier = NotificationIDs.habitCategory
        content.userInfo = ["habitID": habitID.uuidString]
        content.threadIdentifier = "routine"

        var comps = DateComponents()
        comps.hour = minutes / 60
        comps.minute = minutes % 60
        if let weekday { comps.weekday = weekday }
        let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: true)
        try? await center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
    }

    func scheduleOneOff(id: String, title: String, body: String, after seconds: TimeInterval, habitID: String? = nil) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        if let habitID {
            content.categoryIdentifier = NotificationIDs.habitCategory
            content.userInfo = ["habitID": habitID]
        }
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(seconds, 1), repeats: false)
        center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
    }

    func cancel(id: String) {
        center.removePendingNotificationRequests(withIdentifiers: [id])
    }

    // MARK: UNUserNotificationCenterDelegate

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .list, .sound]
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        let content = response.notification.request.content
        guard let idString = content.userInfo["habitID"] as? String, let habitID = UUID(uuidString: idString) else { return }
        switch response.actionIdentifier {
        case NotificationIDs.markDone:
            let key = DateKey.key(for: response.notification.date)
            await MainActor.run {
                HabitStore.setStatus(.done, habitID: habitID, dateKey: key, context: Persistence.container.mainContext)
            }
        case NotificationIDs.snooze:
            scheduleOneOff(id: "snooze-\(idString)-\(Int(Date().timeIntervalSince1970))",
                           title: "Snoozed: \(content.title.replacingOccurrences(of: "In \(Self.preAlertMinutes) min: ", with: ""))",
                           body: content.body,
                           after: TimeInterval(Self.snoozeMinutes * 60),
                           habitID: idString)
        default:
            break
        }
    }
}
