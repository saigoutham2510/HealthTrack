import Foundation
import HealthKit
import Observation

/// Read-only, on-device Apple Health access. No data ever leaves the phone.
@MainActor
@Observable
final class HealthKitManager {
    static let shared = HealthKitManager()

    var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }
    var hasRequested = false
    var stepsToday: Double?
    var activeKcalToday: Double?
    var sleepHoursLastNight: Double?
    var restingHR: Double?
    var latestBodyMassKg: Double?
    var latestBodyMassDate: Date?
    var weeklySteps: [DayValue] = []
    var errorMessage: String?
    var isLoading = false

    private let store = HKHealthStore()

    private var readTypes: Set<HKObjectType> {
        var set = Set<HKObjectType>()
        let quantityIDs: [HKQuantityTypeIdentifier] = [.stepCount, .activeEnergyBurned, .restingHeartRate, .bodyMass]
        for id in quantityIDs {
            set.insert(HKQuantityType(id))
        }
        set.insert(HKCategoryType(.sleepAnalysis))
        return set
    }

    func requestAuthorization() async {
        guard isAvailable else {
            errorMessage = "Health data is not available on this device."
            return
        }
        do {
            try await store.requestAuthorization(toShare: [], read: readTypes)
            hasRequested = true
            UserDefaults.standard.set(true, forKey: "healthKitRequested")
            await refresh()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func refresh() async {
        guard isAvailable else { return }
        isLoading = true
        defer { isLoading = false }
        let cal = Calendar.current
        let startOfToday = cal.startOfDay(for: .now)
        stepsToday = await sum(.stepCount, unit: .count(), from: startOfToday, to: .now)
        activeKcalToday = await sum(.activeEnergyBurned, unit: .kilocalorie(), from: startOfToday, to: .now)
        restingHR = await latest(.restingHeartRate, unit: HKUnit.count().unitDivided(by: .minute()))?.value
        if let mass = await latest(.bodyMass, unit: .gramUnit(with: .kilo)) {
            latestBodyMassKg = mass.value
            latestBodyMassDate = mass.date
        }
        sleepHoursLastNight = await sleepHours()
        var week: [(Date, Double)] = []
        for offset in (0..<7).reversed() {
            guard let day = cal.date(byAdding: .day, value: -offset, to: startOfToday),
                  let next = cal.date(byAdding: .day, value: 1, to: day) else { continue }
            let steps = await sum(.stepCount, unit: .count(), from: day, to: min(next, .now)) ?? 0
            week.append((day, steps))
        }
        weeklySteps = week.map { DayValue(date: $0.0, value: $0.1) }
    }

    private func sum(_ id: HKQuantityTypeIdentifier, unit: HKUnit, from start: Date, to end: Date) async -> Double? {
        let type = HKQuantityType(id)
        let predicate = HKQuery.predicateForSamples(withStart: start, end: end, options: .strictStartDate)
        let descriptor = HKStatisticsQueryDescriptor(predicate: .quantitySample(type: type, predicate: predicate), options: .cumulativeSum)
        do {
            let result = try await descriptor.result(for: store)
            return result?.sumQuantity()?.doubleValue(for: unit)
        } catch {
            return nil
        }
    }

    private func latest(_ id: HKQuantityTypeIdentifier, unit: HKUnit) async -> (value: Double, date: Date)? {
        let type = HKQuantityType(id)
        let descriptor = HKSampleQueryDescriptor(predicates: [.quantitySample(type: type)],
                                                 sortDescriptors: [SortDescriptor(\.endDate, order: .reverse)],
                                                 limit: 1)
        do {
            guard let sample = try await descriptor.result(for: store).first else { return nil }
            return (sample.quantity.doubleValue(for: unit), sample.endDate)
        } catch {
            return nil
        }
    }

    /// Total asleep time between 6 pm yesterday and noon today.
    private func sleepHours() async -> Double? {
        let cal = Calendar.current
        let startOfToday = cal.startOfDay(for: .now)
        guard let start = cal.date(byAdding: .hour, value: -6, to: startOfToday),
              let end = cal.date(byAdding: .hour, value: 12, to: startOfToday) else { return nil }
        let predicate = HKQuery.predicateForSamples(withStart: start, end: end, options: [])
        let descriptor = HKSampleQueryDescriptor(predicates: [.categorySample(type: HKCategoryType(.sleepAnalysis), predicate: predicate)],
                                                 sortDescriptors: [SortDescriptor(\.startDate)])
        do {
            let samples = try await descriptor.result(for: store)
            let asleepValues = Set(HKCategoryValueSleepAnalysis.allAsleepValues.map(\.rawValue))
            let seconds = samples
                .filter { asleepValues.contains($0.value) }
                .reduce(0.0) { $0 + $1.endDate.timeIntervalSince($1.startDate) }
            return seconds > 0 ? seconds / 3600 : nil
        } catch {
            return nil
        }
    }
}
