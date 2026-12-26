# Iron & Glow iOS

A native, single-user iPhone app (**iOS 17+**) built with **Swift, SwiftUI, SwiftData, Charts, HealthKit, and UserNotifications** — with **zero backend, zero database server, zero login/OAuth, and zero cloud sync**. Everything stays 100% on your iPhone, with manual JSON/CSV backup & restore via the iOS Share Sheet and Files app.

---

## Features

- **Direct-to-Today Dashboard:** No sign-in or profile switcher. Pre-seeded baseline profile (33 M, 173 cm, 99.0 kg start, 98.4 kg latest, 75.0 kg target, America/Chicago or device time zone, Indian Non-Veg default) — fully editable in **Settings**.
- **Daily Checklist & Local Notifications:** Pre-loaded 12-block routine (Mon/Wed/Fri Strength, Tue/Thu/Sat Active Recovery, Hydration, AM/PM Skincare, High-Protein Meals, Post-Meal Step Block, Kitchen Curfew, and Alcohol/Grazing Guardrail). Fires **5-minute-before** and start-time alerts with interactive **Mark Done** and **Snooze** actions. Tracks Done / Skipped / Pending per `YYYY-MM-DD`, current & longest streaks, 7-day and 30-day heatmaps, and weekly consistency charts.
- **Weight Logger & Calculators:** One-field morning weigh-in (`kg` / `lbs`), 7-day rolling average, weekly change vs. prior week, live BMI, total lost (kg & %), milestones, and Swift Charts trend graph. Includes **BMI**, **Mifflin-St Jeor RMR/TDEE** with calorie deficit guardrails (never below RMR or 1,200 kcal), **Waist-to-Height Ratio**, and **U.S. Navy Body Fat %** calculator with saved measurement history.
- **Workouts:** Coach-style categorized exercise library (Science-Based Hypertrophy, Athletic/Injury-Proof, Circuit Conditioning, Progressive Overload Compounds, Low-Impact Cardio, Mobility), **Shuffle Workout** for Strength vs. Active Recovery with lock-favorite toggles, set/rep/load logger with progressive overload suggestions, and a background-capable **Rest Timer**.
- **Indian Non-Veg Recipes & Custom Decoder:** High-protein, hair-health focused recipes (Non-Veg default with Eggetarian & Vegetarian filters), measured oil/ghee ingredients, step-by-step procedures, **7-Day Shuffle Meal Plan**, and an **Add/Paste Custom Recipe** decoder for captions and notes.
- **Drinks Tab:** Quick-add & custom logging for Water, Electrolytes/Chaas, Tea/Coffee, Sugary/Soda, Beer, Whiskey/Spirits, Wine/Cocktails, and Other; hydration goal, liquid kcal, **alcohol-free day streak**, and 7-day Swift Charts breakdown.
- **Skincare & Medical Check-In:** AM/PM checklists synced with routine habits, 14-day streak strip, and local reminder for baseline labs, BP, and HbA1c.
- **Local Apple Health & WHOOP Import:** Read-only **HealthKit** metrics (Steps, Active Energy, Sleep, Resting HR, Body Mass), **CSV/JSON FileImporter** for WHOOP (`physiological_cycles.csv` / `sleeps.csv`) or other wearables, plus an on-device **Weekly Progress Summary Card** shareable as text or image.
- **Light, Dark & System Theme:** Switchable in Settings via `@AppStorage("appTheme")`.

---

## Requirements

- **Xcode 16+** (uses Xcode 16 synchronized folder groups; targets **iOS 17.0+**)
- An iPhone running **iOS 17 or later** (or iOS Simulator in Xcode)

---

## Xcode Setup & Running on Your iPhone (Free Apple ID / Sideloading)

1. **Clone & open the project:**
   ```bash
   git clone https://github.com/saigoutham2510/HealthTrack.git
   cd HealthTrack
   open IronGlow.xcodeproj
   ```
2. **Configure Signing:**
   - Select the **IronGlow** project in the Navigator → **IronGlow** target → **Signing & Capabilities**.
   - Enable **Automatically manage signing** and choose your **Personal Team** (your free Apple ID — no \$99 Apple Developer account required).
   - Change the **Bundle Identifier** from `com.ironglow.ios` to something unique to you (e.g., `com.yourname.ironglow`).
3. **Capabilities:**
   - **HealthKit** is pre-configured in `IronGlow.entitlements` (read-only).
     > **Note for Free Apple IDs:** Apple's free Personal Team provisioning profile does **not** allow the HealthKit entitlement on a physical device (it works in the iOS Simulator, and on a device with a paid Apple Developer membership). If Xcode reports a signing error for HealthKit on a free Apple ID, remove the **HealthKit** capability under **Signing & Capabilities** (or clear `IronGlow.entitlements`); the rest of the app (including WHOOP/CSV import, notifications, SwiftData, and charts) runs normally without it.
   - **UserNotifications** require no paid capability and work with a free Apple ID.
4. **Build & Run:**
   - Connect your iPhone via USB (or Wi-Fi), enable **Developer Mode** on your iPhone (*Settings → Privacy & Security → Developer Mode*), select your iPhone in Xcode's destination menu, and press **⌘R**.
   - On first launch on device, trust your Personal Team certificate in *Settings → General → VPN & Device Management*.
   - **Free sideloading note:** Apps signed with a free Apple ID remain valid for **7 days**; reconnect to Xcode and press **⌘R** (or use AltStore / SideStore) to refresh without losing your local SwiftData store.

---

## Backups & Data Portability

Go to **Today → Settings (gear icon) → Export & Import** to:
- **Export JSON Backup** (full snapshot of profile, weights, routine, logs, drinks, skincare, workouts, measurements, custom recipes, and wearable metrics).
- **Export CSVs** (Weights, Habits, Drinks, Workouts, Measurements) compatible with Google Sheets and Excel.
- **Restore JSON Backup** (merge or replace) or import **Weight CSV** / **WHOOP CSV/JSON** files from the Files app.

---

## Disclaimer

Iron & Glow is a personal tracking tool and does not provide medical advice. Consult a qualified healthcare professional before making major dietary, supplement, or exercise changes.
