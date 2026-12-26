# Iron & Glow — HealthTrack

**Live App (PWA):** https://saigoutham2510.github.io/HealthTrack/

A single-user, **100% local-only** health & fitness tracker (**zero backend, zero database server, zero login/OAuth, zero cloud sync**) designed for iPhone — installable straight from Safari via **Share → Add to Home Screen** (just like `jade`), plus the native SwiftUI Xcode project preserved under `ios/`.

## Features
- **Direct-to-Today Dashboard:** Pre-seeded baseline profile (33 M, 173 cm, 99.0 kg start, 98.4 kg latest, 75.0 kg target, 0.5–1.0 kg/wk pace, 1.6–2.0 g/kg protein, 500–750 kcal deficit guardrail never below RMR or 1,200 kcal, Indian Non-Veg default, `America/Chicago` or device time zone) — all editable in **Settings**.
- **Daily Checklist & Analytics:** 12 customizable routine blocks, Done / Skipped / Pending per `YYYY-MM-DD`, local 5-minute heads-up notifications, daily completion ring, per-habit & overall streaks, 7-day & 30-day adherence heatmaps, and 8-week consistency chart.
- **Weight Logger & Calculators:** One-field `kg`/`lbs` morning weigh-in, 7-day rolling average, weekly change, live BMI, total lost (kg & %), trend chart, BMI/RMR/TDEE/protein calculators, Waist-to-Height Ratio, and U.S. Navy Body Fat %.
- **Workouts:** Coach-style categorized exercise library, **Shuffle Workout** for Strength vs. Active Recovery with lock-favorite toggles, progressive overload set/rep/load logger, history, and Rest Timer.
- **Indian Non-Veg Recipes & Decoder:** High-protein hair-health recipes (Non-Veg default + Eggetarian/Vegetarian filters), measured oil/ghee, procedures, **Shuffle 7-Day Meal Plan**, and **Add/Paste Custom Recipe Decoder**.
- **Drinks, Skincare & WHOOP Import:** Quick-add drinks with hydration goal, liquid kcal, alcohol-free streak & 7-day stacked chart; AM/PM skincare checklists + medical check-in tracker; WHOOP/wearable CSV & JSON importer; JSON/CSV backup & restore; and shareable **Weekly Summary Card**.

## Local Development
```bash
npm install
npm run dev
```

## Native SwiftUI Project
The native iOS 17+ SwiftUI + SwiftData + HealthKit Xcode project is also included in [`ios/`](./ios/).
