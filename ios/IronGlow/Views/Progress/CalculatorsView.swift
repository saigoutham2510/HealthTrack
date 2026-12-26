import SwiftUI
import SwiftData
import Charts

struct CalculatorsView: View {
    @Environment(\.modelContext) private var context
    @Query private var profiles: [UserProfile]
    @Query(sort: \WeightEntry.date) private var weights: [WeightEntry]
    @Query(sort: \BodyMeasurement.date, order: .reverse) private var measurements: [BodyMeasurement]

    @State private var heightText = ""
    @State private var weightText = ""
    @State private var waistText = ""
    @State private var neckText = ""
    @State private var hipsText = ""
    @State private var chestText = ""
    @State private var thighText = ""
    @State private var savedMessage: String?

    private var profile: UserProfile? { profiles.first }
    private var sex: Sex { profile?.sex ?? .male }
    private var height: Double? { NumberParse.double(heightText) }
    private var weight: Double? { NumberParse.double(weightText) }

    var body: some View {
        Form {
            bmiSection
            energySection
            measurementSection
            if !measurements.isEmpty { historySection }
        }
        .navigationTitle("Calculators")
        .onAppear(perform: prefill)
        .scrollDismissesKeyboard(.interactively)
    }

    private func prefill() {
        if heightText.isEmpty { heightText = String(format: "%.0f", profile?.heightCm ?? 173) }
        if weightText.isEmpty { weightText = String(format: "%.1f", weights.last?.weightKg ?? profile?.startingWeightKg ?? 98.4) }
        if let m = measurements.first, waistText.isEmpty {
            waistText = fmt(m.waistCm); neckText = fmt(m.neckCm); hipsText = fmt(m.hipsCm)
            chestText = fmt(m.chestCm); thighText = fmt(m.thighCm)
        }
    }

    private func fmt(_ v: Double) -> String { v > 0 ? String(format: "%g", v) : "" }

    // MARK: BMI

    private var bmiSection: some View {
        Section {
            numberField("Height (cm)", $heightText)
            numberField("Weight (kg)", $weightText)
            if let h = height, let w = weight, let bmi = HealthMath.bmi(weightKg: w, heightCm: h) {
                let range = HealthMath.healthyWeightRange(heightCm: h)
                LabeledContent("BMI", value: String(format: "%.1f · %@", bmi, HealthMath.bmiCategory(bmi)))
                LabeledContent("Healthy range", value: String(format: "%.0f–%.0f kg", range.lowerBound, range.upperBound))
                if w > range.upperBound {
                    LabeledContent("To reach BMI 24.9", value: String(format: "−%.1f kg", w - range.upperBound))
                }
                Gauge(value: min(max(bmi, 15), 40), in: 15...40) {
                    Text("BMI")
                } currentValueLabel: {
                    Text(String(format: "%.1f", bmi))
                }
                .gaugeStyle(.accessoryLinear)
                .tint(Gradient(colors: [.blue, .green, .yellow, .orange, .red]))
            } else {
                Text("Enter height and weight.").foregroundStyle(.secondary)
            }
        } header: {
            Text("BMI Calculator")
        } footer: {
            Text("BMI is a screening tool; waist-to-height ratio and body-fat % add context.")
        }
    }

    // MARK: Energy

    private var energySection: some View {
        Section {
            if let h = height, let w = weight, h > 0, w > 0 {
                let age = profile?.age ?? 33
                let rmr = HealthMath.rmr(weightKg: w, heightCm: h, age: age, sex: sex)
                let tdee = HealthMath.tdee(rmr: rmr, activityFactor: profile?.activityFactor ?? 1.375)
                let dMin = profile?.deficitMinKcal ?? 500
                let dMax = profile?.deficitMaxKcal ?? 750
                let high = HealthMath.calorieTarget(tdee: tdee, rmr: rmr, deficit: dMin)
                let low = HealthMath.calorieTarget(tdee: tdee, rmr: rmr, deficit: dMax)
                let target = profile?.targetWeightKg ?? 75
                let pMin = profile?.proteinMinGPerKg ?? 1.6
                let pMax = profile?.proteinMaxGPerKg ?? 2.0
                LabeledContent("RMR (Mifflin-St Jeor)", value: "\(Int(rmr)) kcal")
                LabeledContent("TDEE (×\(String(format: "%.3g", profile?.activityFactor ?? 1.375)))", value: "\(Int(tdee)) kcal")
                LabeledContent("Daily calorie target", value: "\(Int(low))–\(Int(high)) kcal")
                if low <= rmr + 1 || low <= 1201 {
                    Label("Guardrail applied: target never goes below RMR or 1,200 kcal.", systemImage: "shield.lefthalf.filled")
                        .font(.caption).foregroundStyle(.orange)
                }
                LabeledContent("Protein (goal weight \(Int(target)) kg)", value: "\(Int(target * pMin))–\(Int(target * pMax)) g")
                LabeledContent("Protein (current weight)", value: "\(Int(w * pMin))–\(Int(w * pMax)) g")
            } else {
                Text("Enter height and weight above.").foregroundStyle(.secondary)
            }
        } header: {
            Text("Calories & Protein")
        } footer: {
            Text("Deficit of ~500–750 kcal/day below TDEE ≈ 0.5–0.75 kg/week. Protein 1.6–2.0 g/kg supports muscle retention and hair health. Edit inputs in Settings → Profile.")
        }
    }

    // MARK: Measurements

    private var measurementSection: some View {
        Section {
            numberField("Waist at navel (cm)", $waistText)
            numberField("Neck (cm)", $neckText)
            numberField("Hips (cm)", $hipsText)
            numberField("Chest (cm)", $chestText)
            numberField("Thigh (cm)", $thighText)
            if let h = height, let waist = NumberParse.double(waistText) {
                if let whtr = HealthMath.waistToHeight(waistCm: waist, heightCm: h) {
                    LabeledContent("Waist-to-Height", value: String(format: "%.2f · %@", whtr, whtr < 0.5 ? "healthy (<0.50)" : "aim < 0.50"))
                }
                if let neck = NumberParse.double(neckText),
                   let bf = HealthMath.navyBodyFat(sex: sex, heightCm: h, neckCm: neck, waistCm: waist, hipsCm: NumberParse.double(hipsText) ?? 0) {
                    LabeledContent("Body Fat (U.S. Navy)", value: String(format: "%.1f%%", bf))
                    if let w = weight {
                        LabeledContent("Lean mass (est.)", value: String(format: "%.1f kg", w * (1 - bf / 100)))
                    }
                }
            }
            Button {
                saveMeasurement()
            } label: { Label("Save Measurements", systemImage: "square.and.arrow.down") }
                .disabled(NumberParse.double(waistText) == nil)
            if let savedMessage { Text(savedMessage).font(.caption).foregroundStyle(.green) }
        } header: {
            Text("Body Measurements")
        } footer: {
            Text(sex == .male ? "Navy formula (men) uses waist, neck and height." : "Navy formula (women) uses waist, hips, neck and height.")
        }
    }

    private var historySection: some View {
        Section("Waist History") {
            Chart(measurements.filter { $0.waistCm > 0 }) { m in
                LineMark(x: .value("Date", m.date), y: .value("Waist", m.waistCm))
                PointMark(x: .value("Date", m.date), y: .value("Waist", m.waistCm))
            }
            .frame(height: 160)
            ForEach(measurements.prefix(10)) { m in
                VStack(alignment: .leading) {
                    Text(m.date.formatted(date: .abbreviated, time: .omitted)).font(.subheadline)
                    Text("Waist \(fmt(m.waistCm)) · Neck \(fmt(m.neckCm)) · Hips \(fmt(m.hipsCm)) · Chest \(fmt(m.chestCm)) · Thigh \(fmt(m.thighCm)) cm")
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
            .onDelete { offsets in
                let list = Array(measurements.prefix(10))
                for i in offsets where i < list.count { context.delete(list[i]) }
                try? context.save()
            }
        }
    }

    private func numberField(_ title: String, _ text: Binding<String>) -> some View {
        HStack {
            Text(title)
            Spacer()
            TextField("—", text: text)
                .keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing)
                .frame(maxWidth: 100)
        }
    }

    private func saveMeasurement() {
        func value(_ s: String) -> Double { min(max(NumberParse.double(s) ?? 0, 0), 300) }
        guard value(waistText) > 0 else { return }
        context.insert(BodyMeasurement(waistCm: value(waistText), neckCm: value(neckText), hipsCm: value(hipsText),
                                       chestCm: value(chestText), thighCm: value(thighText)))
        try? context.save()
        savedMessage = "Saved \(Date().formatted(date: .abbreviated, time: .shortened))"
    }
}
