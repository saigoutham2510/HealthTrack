import SwiftUI
import SwiftData

@main
struct IronGlowApp: App {
    @AppStorage("appTheme") private var appTheme: String = AppTheme.system.rawValue

    init() {
        NotificationManager.shared.configure()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .preferredColorScheme((AppTheme(rawValue: appTheme) ?? .system).colorScheme)
        }
        .modelContainer(Persistence.container)
    }
}

struct RootView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.scenePhase) private var scenePhase
    @Query(sort: \HabitBlock.sortOrder) private var blocks: [HabitBlock]
    @AppStorage("selectedTab") private var selectedTab = 0
    @AppStorage("didAskNotifications") private var didAskNotifications = false

    var body: some View {
        TabView(selection: $selectedTab) {
            TodayView()
                .tabItem { Label("Today", systemImage: "sun.max.fill") }
                .tag(0)
            WorkoutsView()
                .tabItem { Label("Workouts", systemImage: "dumbbell.fill") }
                .tag(1)
            RecipesView()
                .tabItem { Label("Recipes", systemImage: "fork.knife") }
                .tag(2)
            DrinksView()
                .tabItem { Label("Drinks", systemImage: "drop.fill") }
                .tag(3)
            ProgressDashboardView()
                .tabItem { Label("Progress", systemImage: "chart.line.uptrend.xyaxis") }
                .tag(4)
        }
        .task {
            SeedData.seedIfNeeded(context: context)
            if !didAskNotifications {
                didAskNotifications = true
                await NotificationManager.shared.requestAuthorization()
            }
            NotificationManager.shared.reschedule(blocks: (try? context.fetch(FetchDescriptor<HabitBlock>())) ?? blocks)
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                NotificationManager.shared.reschedule(blocks: blocks)
            }
        }
    }
}
