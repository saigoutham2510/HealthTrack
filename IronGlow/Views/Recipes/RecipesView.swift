import SwiftUI
import SwiftData

struct RecipesView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \CustomRecipe.createdAt, order: .reverse) private var custom: [CustomRecipe]
    @Query private var profiles: [UserProfile]
    @State private var search = ""
    @State private var diet: DietPreference?
    @State private var meal: MealType?
    @State private var showAdd = false

    private var activeDiet: DietPreference { diet ?? profiles.first?.diet ?? .nonVeg }

    private var allRecipes: [Recipe] { custom.map(\.asRecipe) + RecipeLibrary.all }

    private var filtered: [Recipe] {
        allRecipes.filter { r in
            activeDiet.allowedRecipeDiets.contains(r.diet)
            && (meal == nil || r.mealType == meal)
            && (search.isEmpty || r.title.localizedCaseInsensitiveContains(search)
                || r.ingredients.contains { $0.localizedCaseInsensitiveContains(search) }
                || r.hairNutrients.contains { $0.localizedCaseInsensitiveContains(search) })
        }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Diet", selection: Binding(get: { activeDiet }, set: { diet = $0 })) {
                        ForEach(DietPreference.allCases) { Text($0.label).tag($0) }
                    }
                    .pickerStyle(.segmented)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack {
                            FilterChip(title: "All meals", selected: meal == nil) { meal = nil }
                            ForEach(MealType.allCases) { m in
                                FilterChip(title: m.label, selected: meal == m) { meal = m }
                            }
                        }
                    }
                    NavigationLink { MealPlanView(recipes: allRecipes.filter { activeDiet.allowedRecipeDiets.contains($0.diet) }) } label: {
                        Label("Shuffle 7-Day Meal Plan", systemImage: "shuffle")
                    }
                } footer: {
                    Text(activeDiet == .nonVeg ? "Non-Veg shows chicken, fish, egg and vegetarian dishes." : "Showing \(activeDiet.label) dishes.")
                }

                Section("\(filtered.count) recipes") {
                    ForEach(filtered) { r in
                        NavigationLink { RecipeDetailView(recipe: r) } label: { RecipeRow(recipe: r) }
                            .swipeActions {
                                if r.isCustom {
                                    Button(role: .destructive) { delete(r) } label: { Label("Delete", systemImage: "trash") }
                                }
                            }
                    }
                }
            }
            .searchable(text: $search, prompt: "Search recipes, ingredients, nutrients")
            .navigationTitle("Recipes")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showAdd = true } label: { Image(systemName: "plus") }
                        .accessibilityLabel("Add custom recipe")
                }
            }
            .sheet(isPresented: $showAdd) { CustomRecipeForm() }
        }
    }

    private func delete(_ recipe: Recipe) {
        if let match = custom.first(where: { "custom-\($0.id.uuidString)" == recipe.id }) {
            context.delete(match)
            try? context.save()
        }
    }
}

struct FilterChip: View {
    let title: String
    let selected: Bool
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(.semibold))
                .padding(.horizontal, 12).padding(.vertical, 6)
                .background(selected ? Color.accentColor : Color(.tertiarySystemFill), in: Capsule())
                .foregroundStyle(selected ? Color.white : Color.primary)
        }
        .buttonStyle(.plain)
    }
}

struct DietBadge: View {
    let diet: DietPreference
    var color: Color {
        switch diet {
        case .nonVeg: return .red
        case .eggetarian: return .orange
        case .vegetarian: return .green
        }
    }
    var body: some View {
        Text(diet.label)
            .font(.caption2.bold())
            .padding(.horizontal, 6).padding(.vertical, 2)
            .background(color.opacity(0.15), in: Capsule())
            .foregroundStyle(color)
    }
}

struct RecipeRow: View {
    let recipe: Recipe
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(recipe.title).font(.subheadline.weight(.semibold))
            HStack(spacing: 8) {
                DietBadge(diet: recipe.diet)
                Text(recipe.mealType.label)
                Text("\(recipe.kcal) kcal")
                Text("\(recipe.proteinG) g protein").foregroundStyle(Color.accentColor)
                if recipe.isCustom { Image(systemName: "person.crop.circle.badge.plus") }
            }
            .font(.caption).foregroundStyle(.secondary)
        }
    }
}

struct RecipeDetailView: View {
    let recipe: Recipe
    @State private var checked: Set<Int> = []

    var shareText: String {
        var text = "\(recipe.title)\n\(recipe.kcal) kcal · \(recipe.proteinG) g protein\n\nIngredients:\n"
        text += recipe.ingredients.map { "• \($0)" }.joined(separator: "\n")
        text += "\n\nMethod:\n"
        text += recipe.steps.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n")
        if !recipe.tip.isEmpty { text += "\n\nTip: \(recipe.tip)" }
        return text
    }

    var body: some View {
        List {
            Section {
                HStack {
                    StatTile(title: "Calories", value: "\(recipe.kcal)", subtitle: "kcal (est.)")
                    StatTile(title: "Protein", value: "\(recipe.proteinG) g", subtitle: "est.")
                    if recipe.prepMinutes > 0 {
                        StatTile(title: "Time", value: "\(recipe.prepMinutes)m")
                    }
                }
                .listRowInsets(EdgeInsets())
                .listRowBackground(Color.clear)
                if !recipe.hairNutrients.isEmpty {
                    Label(recipe.hairNutrients.joined(separator: " · "), systemImage: "sparkles")
                        .font(.caption).foregroundStyle(.purple)
                }
            }
            Section("Ingredients") {
                ForEach(Array(recipe.ingredients.enumerated()), id: \.offset) { i, item in
                    Button {
                        if checked.contains(i) { checked.remove(i) } else { checked.insert(i) }
                    } label: {
                        HStack(alignment: .top) {
                            Image(systemName: checked.contains(i) ? "checkmark.square.fill" : "square")
                                .foregroundStyle(Color.accentColor)
                            Text(item).foregroundStyle(Color.primary)
                        }
                    }
                }
            }
            Section("Procedure") {
                ForEach(Array(recipe.steps.enumerated()), id: \.offset) { i, step in
                    HStack(alignment: .top, spacing: 10) {
                        Text("\(i + 1)").font(.caption.bold()).frame(width: 22, height: 22)
                            .background(Color.accentColor.opacity(0.2), in: Circle())
                        Text(step)
                    }
                }
            }
            if !recipe.tip.isEmpty {
                Section("Tip") { Text(recipe.tip) }
            }
        }
        .navigationTitle(recipe.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ShareLink(item: shareText) { Image(systemName: "square.and.arrow.up") }
        }
    }
}

struct MealPlanDay: Codable, Identifiable {
    var id: Int { day }
    let day: Int
    let breakfast: String?
    let lunch: String?
    let dinner: String?
}

struct MealPlanView: View {
    let recipes: [Recipe]
    @AppStorage("mealPlanJSON") private var planJSON = ""

    private var plan: [MealPlanDay] {
        guard let data = planJSON.data(using: .utf8),
              let days = try? JSONDecoder().decode([MealPlanDay].self, from: data) else { return [] }
        return days
    }

    private func recipe(_ id: String?) -> Recipe? {
        guard let id else { return nil }
        return recipes.first { $0.id == id }
    }

    var body: some View {
        List {
            Section {
                Button { shuffle() } label: { Label("Shuffle Meal Plan", systemImage: "shuffle").font(.headline) }
            } footer: {
                Text("Breakfast, lunch and dinner for 7 days from your diet filter. Totals are estimates – adjust portions to your calorie target.")
            }
            let symbols = DateKey.calendar.weekdaySymbols
            ForEach(plan) { day in
                let meals = [recipe(day.breakfast), recipe(day.lunch), recipe(day.dinner)].compactMap { $0 }
                Section {
                    ForEach(meals) { r in
                        NavigationLink { RecipeDetailView(recipe: r) } label: {
                            VStack(alignment: .leading) {
                                Text(r.mealType.label).font(.caption).foregroundStyle(.secondary)
                                Text(r.title).font(.subheadline)
                            }
                        }
                    }
                } header: {
                    Text(dayName(day.day, symbols: symbols))
                } footer: {
                    Text("≈ \(meals.reduce(0) { $0 + $1.kcal }) kcal · \(meals.reduce(0) { $0 + $1.proteinG }) g protein")
                }
            }
        }
        .navigationTitle("Meal Plan")
        .toolbar {
            if !plan.isEmpty {
                ShareLink(item: planText) { Image(systemName: "square.and.arrow.up") }
            }
        }
        .onAppear {
            // Regenerate if empty or if saved recipes no longer match the filter.
            if plan.isEmpty || plan.contains(where: { recipe($0.lunch) == nil && recipe($0.breakfast) == nil }) { shuffle() }
        }
    }

    private func dayName(_ offset: Int, symbols: [String]) -> String {
        let date = DateKey.calendar.date(byAdding: .day, value: offset, to: DateKey.startOfDay(.now)) ?? .now
        let wd = DateKey.calendar.component(.weekday, from: date)
        return (1...symbols.count).contains(wd) ? symbols[wd - 1] : "Day \(offset + 1)"
    }

    private var planText: String {
        let symbols = DateKey.calendar.weekdaySymbols
        return plan.map { d in
            let lines = [recipe(d.breakfast), recipe(d.lunch), recipe(d.dinner)].compactMap { $0 }
                .map { "  \($0.mealType.label): \($0.title)" }
            return dayName(d.day, symbols: symbols) + "\n" + lines.joined(separator: "\n")
        }.joined(separator: "\n\n")
    }

    private func shuffle() {
        func pick(_ type: MealType, avoiding: String?) -> String? {
            var pool = recipes.filter { $0.mealType == type }
            if type != .breakfast && pool.count < 2 {
                pool = recipes.filter { $0.mealType == .lunch || $0.mealType == .dinner }
            }
            let options = pool.filter { $0.id != avoiding }
            return (options.randomElement() ?? pool.randomElement())?.id
        }
        var days: [MealPlanDay] = []
        var lastLunch: String?, lastDinner: String?, lastBreakfast: String?
        for d in 0..<7 {
            let b = pick(.breakfast, avoiding: lastBreakfast)
            let l = pick(.lunch, avoiding: lastLunch)
            var dn = pick(.dinner, avoiding: lastDinner)
            if dn == l { dn = pick(.dinner, avoiding: l) }
            days.append(MealPlanDay(day: d, breakfast: b, lunch: l, dinner: dn))
            lastBreakfast = b; lastLunch = l; lastDinner = dn
        }
        if let data = try? JSONEncoder().encode(days), let s = String(data: data, encoding: .utf8) {
            planJSON = s
        }
    }
}

struct CustomRecipeForm: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var pasted = ""
    @State private var title = ""
    @State private var diet: DietPreference = .nonVeg
    @State private var meal: MealType = .lunch
    @State private var kcalText = ""
    @State private var proteinText = ""
    @State private var ingredientsText = ""
    @State private var stepsText = ""
    @State private var notes = ""

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Paste an Instagram/YouTube caption or recipe notes here…", text: $pasted, axis: .vertical)
                        .lineLimit(4...10)
                    Button {
                        decode()
                    } label: { Label("Decode Pasted Text", systemImage: "wand.and.stars") }
                        .disabled(pasted.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                } header: {
                    Text("Recipe Decoder")
                } footer: {
                    Text("We look for headings like Ingredients / Method, numbered steps, kcal and protein. Review the fields below before saving.")
                }
                Section("Details") {
                    TextField("Title", text: $title)
                    Picker("Diet", selection: $diet) { ForEach(DietPreference.allCases) { Text($0.label).tag($0) } }
                    Picker("Meal", selection: $meal) { ForEach(MealType.allCases) { Text($0.label).tag($0) } }
                    TextField("Calories (kcal)", text: $kcalText).keyboardType(.numberPad)
                    TextField("Protein (g)", text: $proteinText).keyboardType(.numberPad)
                }
                Section("Ingredients (one per line, include measured oil/ghee)") {
                    TextField("e.g. 200 g chicken breast", text: $ingredientsText, axis: .vertical).lineLimit(3...12)
                }
                Section("Procedure (one step per line)") {
                    TextField("e.g. Marinate chicken 30 min", text: $stepsText, axis: .vertical).lineLimit(3...12)
                }
                Section("Notes") {
                    TextField("Tips, source, substitutions", text: $notes, axis: .vertical)
                }
            }
            .navigationTitle("Add Recipe")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .disabled(title.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }

    private func decode() {
        let result = RecipeLibrary.decode(pasted)
        title = result.title
        diet = result.diet
        meal = result.meal
        if let k = result.kcal { kcalText = "\(k)" }
        if let p = result.protein { proteinText = "\(p)" }
        if !result.ingredients.isEmpty { ingredientsText = result.ingredients.joined(separator: "\n") }
        if !result.steps.isEmpty { stepsText = result.steps.joined(separator: "\n") }
        if result.ingredients.isEmpty && result.steps.isEmpty { notes = pasted }
    }

    private func save() {
        let lines: (String) -> [String] = { text in
            text.components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        }
        let recipe = CustomRecipe(title: title.trimmingCharacters(in: .whitespaces), diet: diet, mealType: meal,
                                  kcal: max(NumberParse.int(kcalText) ?? 0, 0), proteinG: max(NumberParse.int(proteinText) ?? 0, 0),
                                  ingredients: lines(ingredientsText), steps: lines(stepsText), notes: notes, sourceText: pasted)
        context.insert(recipe)
        try? context.save()
        dismiss()
    }
}
