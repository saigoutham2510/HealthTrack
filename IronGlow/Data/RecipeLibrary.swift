import Foundation

enum MealType: String, CaseIterable, Codable, Identifiable {
    case breakfast, lunch, dinner, snack
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

struct Recipe: Identifiable, Hashable, Codable {
    let id: String
    let title: String
    let diet: DietPreference
    let mealType: MealType
    let kcal: Int
    let proteinG: Int
    let prepMinutes: Int
    let hairNutrients: [String]
    let ingredients: [String]
    let steps: [String]
    let tip: String
    var isCustom: Bool = false
}

/// Built-in Indian high-protein, hair-health focused recipes. Oil/ghee is always measured.
enum RecipeLibrary {
    static let all: [Recipe] = [
        Recipe(id: "egg-bhurji-palak", title: "Egg Bhurji with Palak & Tomatoes + 2 Phulkas", diet: .eggetarian, mealType: .breakfast,
               kcal: 430, proteinG: 30, prepMinutes: 15,
               hairNutrients: ["Biotin", "Iron", "Vitamin C", "Protein"],
               ingredients: ["3 whole eggs + 2 egg whites", "1 cup chopped palak (spinach)", "1 medium tomato, chopped",
                             "1 small onion, chopped", "1 green chilli, slit", "¼ tsp turmeric, ½ tsp garam masala, salt",
                             "1 tsp ghee or mustard oil (measured)", "Fresh coriander", "2 phulkas (whole-wheat, no ghee on top)"],
               steps: ["Heat 1 tsp ghee in a non-stick kadai on medium.",
                       "Sauté onion and chilli 2 minutes until translucent.",
                       "Add tomato, turmeric and salt; cook 2–3 minutes until soft.",
                       "Fold in palak and cook until just wilted (keeps vitamin C).",
                       "Pour in whisked eggs + whites; stir gently until soft curds form.",
                       "Finish with garam masala and coriander. Serve with 2 dry phulkas."],
               tip: "Squeeze lemon on top – vitamin C boosts iron absorption from palak."),
        Recipe(id: "masala-omelette", title: "Masala Omelette (Palak & Tomato) + Phulka", diet: .eggetarian, mealType: .breakfast,
               kcal: 380, proteinG: 27, prepMinutes: 10,
               hairNutrients: ["Biotin", "Iron", "Vitamin C"],
               ingredients: ["2 whole eggs + 3 egg whites", "½ cup chopped palak", "¼ cup tomato & onion, finely chopped",
                             "1 green chilli, coriander, pinch of turmeric & salt", "1 tsp oil (measured)", "1 phulka"],
               steps: ["Whisk eggs, whites, spices and vegetables together.",
                       "Heat 1 tsp oil in a non-stick pan on medium-low.",
                       "Pour mixture, cover and cook 2 minutes until the base sets.",
                       "Flip carefully and cook 1 more minute.",
                       "Serve with 1 phulka and a few cucumber slices."],
               tip: "Cooking low and covered keeps the omelette fluffy with little oil."),
        Recipe(id: "moong-chilla-egg", title: "Moong Dal Chilla Stuffed with Egg Whites + Mint Chutney", diet: .eggetarian, mealType: .breakfast,
               kcal: 410, proteinG: 32, prepMinutes: 25,
               hairNutrients: ["Iron", "Zinc", "Folate", "Protein"],
               ingredients: ["½ cup yellow moong dal, soaked 4 hrs", "4 egg whites", "1 small onion & capsicum, chopped",
                             "1-inch ginger, 1 green chilli", "Salt, cumin", "1 tsp oil (measured, for 2 chillas)",
                             "Mint chutney: 1 cup mint + coriander, 2 tbsp hung curd, lemon, salt"],
               steps: ["Grind soaked moong with ginger, chilli, cumin and salt into a smooth pouring batter.",
                       "Scramble egg whites with onion and capsicum in a dry non-stick pan; keep aside.",
                       "Heat tawa, brush with ½ tsp oil and spread a ladle of batter thinly.",
                       "Cook until edges lift, flip, cook 1 minute.",
                       "Fill with egg-white scramble, fold and serve with mint chutney.",
                       "Chutney: blend mint, coriander, hung curd, lemon and salt."],
               tip: "Moong + egg whites gives a complete amino-acid profile for keratin building."),
        Recipe(id: "eggs-oats-upma", title: "Boiled Eggs + Vegetable Oats Upma", diet: .eggetarian, mealType: .breakfast,
               kcal: 420, proteinG: 26, prepMinutes: 20,
               hairNutrients: ["Biotin", "Zinc", "Selenium"],
               ingredients: ["3 boiled eggs", "½ cup rolled oats, dry-roasted", "½ cup mixed veg (carrot, peas, beans)",
                             "1 tsp oil, ½ tsp mustard seeds, curry leaves", "Green chilli, ginger, salt, lemon"],
               steps: ["Boil eggs for 9 minutes, cool in water, peel.",
                       "Dry-roast oats 2 minutes; set aside.",
                       "Heat 1 tsp oil; crackle mustard seeds and curry leaves; add chilli and ginger.",
                       "Add vegetables, sauté 3 minutes, add 1 cup water and salt; bring to boil.",
                       "Stir in oats and cook 2–3 minutes until thick. Finish with lemon.",
                       "Serve with eggs halved and sprinkled with pepper."],
               tip: "Egg yolks are one of the richest food sources of biotin."),
        Recipe(id: "eggs-ragi-dosa", title: "Boiled Eggs + Ragi Dosa with Sambar", diet: .eggetarian, mealType: .breakfast,
               kcal: 450, proteinG: 27, prepMinutes: 25,
               hairNutrients: ["Iron", "Calcium", "Biotin"],
               ingredients: ["2 boiled eggs + 2 egg whites", "2 ragi dosas (½ cup ragi flour + 2 tbsp urad, curd to ferment)",
                             "1 cup sambar (toor dal + vegetables)", "1 tsp oil for the tawa (measured)"],
               steps: ["Make ragi batter with ragi flour, urad flour, curd, salt and water; rest 30 min (or overnight).",
                       "Heat tawa, wipe with ½ tsp oil and spread batter thin.",
                       "Cook until crisp at the edges; no need to flip.",
                       "Serve with sambar and boiled eggs."],
               tip: "Ragi provides iron and calcium; sambar adds plant protein and fibre."),
        Recipe(id: "tandoori-chicken", title: "Tandoori Chicken + Kachumber Salad + Phulkas", diet: .nonVeg, mealType: .lunch,
               kcal: 520, proteinG: 48, prepMinutes: 40,
               hairNutrients: ["Protein", "Zinc", "Vitamin B12", "Vitamin C"],
               ingredients: ["200 g skinless chicken (leg or breast)", "3 tbsp hung curd", "1 tbsp ginger-garlic paste",
                             "1 tsp Kashmiri chilli, ½ tsp garam masala, ½ tsp kasuri methi, salt, lemon",
                             "1 tsp mustard oil (measured)", "Kachumber: cucumber, onion, tomato, lemon, chaat masala", "2 phulkas"],
               steps: ["Score chicken; rub with lemon and salt for 10 minutes.",
                       "Mix hung curd, ginger-garlic, spices and 1 tsp mustard oil; marinate chicken ≥1 hr (overnight best).",
                       "Bake at 220 °C / air-fry at 200 °C for 20–25 minutes, turning once, until 74 °C inside.",
                       "Toss kachumber vegetables with lemon and chaat masala.",
                       "Serve chicken with kachumber and 2 phulkas."],
               tip: "Grilling instead of frying saves ~150 kcal versus restaurant tandoori."),
        Recipe(id: "baked-fish-curry", title: "Low-Oil Grilled/Baked Masala Fish Curry", diet: .nonVeg, mealType: .dinner,
               kcal: 410, proteinG: 40, prepMinutes: 35,
               hairNutrients: ["Omega-3", "Protein", "Selenium", "Vitamin D"],
               ingredients: ["200 g fish (rohu, surmai, salmon or basa)", "½ tsp turmeric, 1 tsp chilli, salt, lemon",
                             "1 onion, 2 tomatoes, puréed", "1 tsp ginger-garlic paste", "½ tsp mustard seeds, curry leaves",
                             "2 tsp mustard or coconut oil (measured)", "½ cup brown rice or 1 phulka"],
               steps: ["Marinate fish with turmeric, chilli, salt and lemon for 15 minutes.",
                       "Grill or bake at 200 °C for 10–12 minutes (no frying).",
                       "Meanwhile heat 2 tsp oil, crackle mustard seeds & curry leaves; add onion and ginger-garlic, cook 5 minutes.",
                       "Add tomato purée and spices; simmer until oil separates, add ½ cup water.",
                       "Slide in grilled fish and simmer 3 minutes. Serve with rice or phulka."],
               tip: "Fatty fish (salmon, mackerel, sardine) adds hair-friendly omega-3s."),
        Recipe(id: "homestyle-chicken-curry", title: "Homestyle Chicken Curry (No Cream) + Cucumber Raita", diet: .nonVeg, mealType: .dinner,
               kcal: 540, proteinG: 46, prepMinutes: 45,
               hairNutrients: ["Protein", "Zinc", "Iron", "B-vitamins"],
               ingredients: ["220 g skinless chicken on the bone", "1 large onion, 2 tomatoes", "1 tbsp ginger-garlic paste",
                             "Whole spices: bay leaf, 2 cloves, 1 cardamom", "Turmeric, chilli, coriander powder, garam masala",
                             "2 tsp oil or ghee (measured)", "Raita: ½ cup low-fat curd, ½ cucumber grated, roasted cumin", "1 phulka or ½ cup rice"],
               steps: ["Heat 2 tsp oil; temper whole spices.",
                       "Add onion and cook to golden (add splashes of water instead of more oil).",
                       "Add ginger-garlic, then tomatoes and powdered spices; cook to a thick masala.",
                       "Add chicken, sear 5 minutes, add 1 cup water; cover and simmer 20 minutes.",
                       "Finish with garam masala and coriander.",
                       "Mix raita ingredients and serve on the side."],
               tip: "Thicken gravy with a spoon of curd instead of cream to keep it lean."),
        Recipe(id: "chicken-tikka-bhindi", title: "Chicken Tikka / Grilled Breast + Sautéed Bhindi or Palak", diet: .nonVeg, mealType: .lunch,
               kcal: 470, proteinG: 50, prepMinutes: 35,
               hairNutrients: ["Protein", "Iron", "Vitamin C", "Folate"],
               ingredients: ["200 g chicken breast, cubed", "3 tbsp hung curd, tikka spices, lemon, salt",
                             "200 g bhindi (or 2 cups palak)", "½ tsp cumin, 1 onion sliced, amchur",
                             "2 tsp oil total (measured)"],
               steps: ["Marinate chicken in curd, spices and lemon for 30 minutes.",
                       "Skewer and grill/air-fry at 200 °C for 15 minutes, brushing with ½ tsp oil.",
                       "Heat 1½ tsp oil, add cumin and onion, then bhindi; cook uncovered 10 minutes until not slimy.",
                       "Season with salt and amchur (or wilt palak with garlic).",
                       "Plate tikka with the vegetable and lemon wedges."],
               tip: "High-protein, low-carb lunch: ideal on strength days."),
        Recipe(id: "fish-tikka-veg", title: "Fish Tikka + Sautéed Vegetables", diet: .nonVeg, mealType: .dinner,
               kcal: 380, proteinG: 42, prepMinutes: 30,
               hairNutrients: ["Omega-3", "Protein", "Vitamin C", "Selenium"],
               ingredients: ["200 g firm fish (basa, surmai, salmon) cubed", "2 tbsp hung curd, ajwain, chilli, turmeric, lemon",
                             "2 cups capsicum, zucchini, broccoli, mushrooms", "Garlic, black pepper", "1½ tsp oil (measured)"],
               steps: ["Marinate fish with curd, ajwain and spices for 20 minutes.",
                       "Grill at 220 °C for 8–10 minutes until flaky.",
                       "Sauté vegetables in 1 tsp oil with garlic on high heat 4–5 minutes.",
                       "Season with salt and pepper; serve with the fish tikka and mint chutney."],
               tip: "Broccoli and capsicum are rich in vitamin C for collagen support."),
        Recipe(id: "tandoori-chicken-salad", title: "Tandoori Chicken Salad with Lemon & Mint Chutney", diet: .nonVeg, mealType: .lunch,
               kcal: 420, proteinG: 45, prepMinutes: 20,
               hairNutrients: ["Protein", "Vitamin C", "Iron"],
               ingredients: ["180 g leftover tandoori chicken, shredded", "2 cups lettuce, cucumber, onion, tomato",
                             "½ cup boiled chickpeas or sprouts", "2 tbsp mint chutney thinned with curd", "Lemon, chaat masala",
                             "1 tsp olive or mustard oil (measured)"],
               steps: ["Shred cooked tandoori chicken.",
                       "Toss vegetables and chickpeas in a large bowl.",
                       "Whisk mint chutney, curd, lemon and 1 tsp oil into a dressing.",
                       "Combine everything, sprinkle chaat masala and serve chilled."],
               tip: "Great meal-prep lunch: keep dressing separate until eating."),
        Recipe(id: "egg-curry-dal", title: "Egg Curry (Whole + Whites) + Dal", diet: .eggetarian, mealType: .dinner,
               kcal: 520, proteinG: 38, prepMinutes: 35,
               hairNutrients: ["Biotin", "Iron", "Zinc", "Protein"],
               ingredients: ["2 whole eggs + 4 whites (boiled; whites cooked as a set omelette and cubed)", "1 onion, 2 tomatoes puréed",
                             "Ginger-garlic, turmeric, chilli, coriander powder, garam masala", "2 tsp oil (measured)",
                             "¾ cup cooked masoor or moong dal", "1 phulka (optional)"],
               steps: ["Boil eggs 9 minutes; steam egg whites in a greased bowl 8 minutes and cube.",
                       "Heat 2 tsp oil, cook onion to golden, add ginger-garlic and tomato purée.",
                       "Add spices and cook to a thick masala; add ¾ cup water and simmer.",
                       "Score boiled eggs and add with white cubes; simmer 5 minutes.",
                       "Serve with a bowl of tempered dal."],
               tip: "Adding steamed whites doubles protein without extra yolk calories."),
        Recipe(id: "paneer-bhurji", title: "Paneer Bhurji with Capsicum + Phulka", diet: .vegetarian, mealType: .breakfast,
               kcal: 460, proteinG: 28, prepMinutes: 15,
               hairNutrients: ["Protein", "Calcium", "Vitamin C"],
               ingredients: ["120 g low-fat paneer, crumbled", "1 capsicum, 1 onion, 1 tomato chopped", "Turmeric, chilli, salt, kasuri methi",
                             "1 tsp oil (measured)", "1 phulka"],
               steps: ["Heat 1 tsp oil, sauté onion and capsicum 3 minutes.",
                       "Add tomato and spices; cook until soft.",
                       "Fold in paneer and kasuri methi; heat 2 minutes.",
                       "Serve with 1 phulka."],
               tip: "Use low-fat or homemade toned-milk paneer to save ~100 kcal."),
        Recipe(id: "soya-pulao", title: "Soya Chunk & Vegetable Pulao + Raita", diet: .vegetarian, mealType: .lunch,
               kcal: 480, proteinG: 32, prepMinutes: 30,
               hairNutrients: ["Protein", "Iron", "Zinc"],
               ingredients: ["50 g dry soya chunks, soaked & squeezed", "½ cup basmati rice", "1 cup mixed vegetables",
                             "Whole spices, mint", "1½ tsp ghee (measured)", "½ cup low-fat curd raita"],
               steps: ["Soak soya chunks in hot water 10 minutes, squeeze dry.",
                       "Heat ghee, temper whole spices, add vegetables and soya; sauté 3 minutes.",
                       "Add washed rice, salt and 1 cup water; cook covered 12 minutes (or 2 whistles).",
                       "Rest 5 minutes, fluff and serve with raita."],
               tip: "Soya is one of the densest plant proteins (~52 g/100 g dry)."),
        Recipe(id: "rajma-bowl", title: "Rajma + Brown Rice + Salad", diet: .vegetarian, mealType: .dinner,
               kcal: 500, proteinG: 22, prepMinutes: 40,
               hairNutrients: ["Iron", "Zinc", "Folate"],
               ingredients: ["1 cup cooked rajma", "½ cup cooked brown rice", "Onion-tomato masala", "1½ tsp oil (measured)", "Salad with lemon"],
               steps: ["Cook onion-tomato masala in 1½ tsp oil with spices.",
                       "Add cooked rajma and ½ cup water; simmer 15 minutes, mash a few beans.",
                       "Serve with brown rice and lemony salad."],
               tip: "Pair with a side of curd or extra paneer to raise protein."),
        Recipe(id: "sprouts-chaat", title: "Moong Sprouts Chaat + Chaas", diet: .vegetarian, mealType: .snack,
               kcal: 220, proteinG: 14, prepMinutes: 10,
               hairNutrients: ["Vitamin C", "Iron", "Folate"],
               ingredients: ["1 cup moong sprouts, steamed", "Onion, tomato, cucumber, coriander", "Lemon, chaat masala, roasted cumin",
                             "1 glass chaas (buttermilk)"],
               steps: ["Steam sprouts 5 minutes.",
                       "Toss with vegetables, lemon and spices.",
                       "Serve with a glass of spiced chaas."],
               tip: "Perfect 4 pm snack to prevent evening grazing."),
        Recipe(id: "chicken-keema-matar", title: "Lean Chicken Keema Matar + Phulka", diet: .nonVeg, mealType: .dinner,
               kcal: 480, proteinG: 44, prepMinutes: 30,
               hairNutrients: ["Protein", "Zinc", "Iron"],
               ingredients: ["200 g lean chicken mince", "½ cup green peas", "1 onion, 1 tomato, ginger-garlic", "Keema spices",
                             "2 tsp oil (measured)", "1 phulka"],
               steps: ["Heat 2 tsp oil, sauté onion and ginger-garlic.",
                       "Add mince, breaking up, cook 6 minutes.",
                       "Add tomato, spices and peas; cook covered 10 minutes.",
                       "Finish with coriander and lemon; serve with phulka."],
               tip: "Mince cooks fast – an ideal quick weeknight dinner.")
    ]

    static func recipe(id: String) -> Recipe? { all.first { $0.id == id } }

    /// Heuristic decoder for pasted captions / recipe notes.
    static func decode(_ text: String) -> (title: String, ingredients: [String], steps: [String], kcal: Int?, protein: Int?, diet: DietPreference, meal: MealType) {
        let lines = text.components(separatedBy: .newlines)
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }
        var title = lines.first ?? "Custom Recipe"
        title = title.trimmingCharacters(in: CharacterSet(charactersIn: "#*-•📌🔥 "))
        if title.count > 80 { title = String(title.prefix(80)) }

        enum Section { case none, ingredients, steps }
        var section: Section = .none
        var ingredients: [String] = []
        var steps: [String] = []
        let bulletChars = CharacterSet(charactersIn: "-•*–▪️✅👉🔸 ")

        for line in lines.dropFirst() {
            let lower = line.lowercased()
            if lower.hasPrefix("ingredient") || lower.contains("you'll need") || lower.contains("you will need") {
                section = .ingredients; continue
            }
            if lower.hasPrefix("method") || lower.hasPrefix("steps") || lower.hasPrefix("procedure")
                || lower.hasPrefix("instructions") || lower.hasPrefix("directions") || lower.hasPrefix("how to") {
                section = .steps; continue
            }
            var cleaned = line.trimmingCharacters(in: bulletChars)
            // Strip numbering such as "1." "2)" "Step 3:"
            if let range = cleaned.range(of: #"^(step\s*)?\d+[\.\):-]\s*"#, options: [.regularExpression, .caseInsensitive]) {
                cleaned.removeSubrange(range)
                if section == .none { section = .steps }
            }
            guard !cleaned.isEmpty else { continue }
            switch section {
            case .ingredients: ingredients.append(cleaned)
            case .steps: steps.append(cleaned)
            case .none:
                // Guess: lines with quantities look like ingredients.
                if cleaned.range(of: #"\d+\s*(g|gm|kg|ml|tbsp|tsp|cup|cups|pcs|nos)\b"#, options: [.regularExpression, .caseInsensitive]) != nil {
                    ingredients.append(cleaned)
                } else if cleaned.count > 40 {
                    steps.append(cleaned)
                }
            }
        }

        let kcal = firstNumber(in: text, patterns: [#"(\d{2,4})\s*(k?cal|calories)"#, #"calories[:\s]*(\d{2,4})"#])
        let protein = firstNumber(in: text, patterns: [#"(\d{1,3})\s*g(ms)?\s*(of\s*)?protein"#, #"protein[:\s-]*(\d{1,3})"#])

        let lower = text.lowercased()
        let meatWords = ["chicken", "mutton", "fish", "prawn", "shrimp", "lamb", "keema", "salmon", "tuna", "basa", "surmai", "rohu", "pork", "turkey"]
        let diet: DietPreference
        if meatWords.contains(where: { lower.contains($0) }) { diet = .nonVeg }
        else if lower.contains("egg") { diet = .eggetarian }
        else { diet = .vegetarian }

        let meal: MealType
        if lower.contains("breakfast") || lower.contains("omelette") || lower.contains("chilla") || lower.contains("dosa") { meal = .breakfast }
        else if lower.contains("dinner") { meal = .dinner }
        else if lower.contains("snack") { meal = .snack }
        else { meal = .lunch }

        return (title.isEmpty ? "Custom Recipe" : title, ingredients, steps, kcal, protein, diet, meal)
    }

    private static func firstNumber(in text: String, patterns: [String]) -> Int? {
        for pattern in patterns {
            guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { continue }
            let ns = text as NSString
            if let match = regex.firstMatch(in: text, range: NSRange(location: 0, length: ns.length)), match.numberOfRanges > 1 {
                let r = match.range(at: 1)
                if r.location != NSNotFound, let value = Int(ns.substring(with: r)) { return value }
            }
        }
        return nil
    }
}
