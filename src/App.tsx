import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Sun, Dumbbell, UtensilsCrossed, Droplets, TrendingUp, Settings } from 'lucide-react';
import type { AppState } from './types';
import { loadState, saveState } from './utils/transfer';
import { buildAutoWeeklySnapshots, formatMinutes, isScheduledOn } from './utils/analytics';
import { TodayTab } from './components/TodayTab';

const WorkoutsTab = lazy(() => import('./components/WorkoutsTab').then((m) => ({ default: m.WorkoutsTab })));
const RecipesTab = lazy(() => import('./components/RecipesTab').then((m) => ({ default: m.RecipesTab })));
const DrinksTab = lazy(() => import('./components/DrinksTab').then((m) => ({ default: m.DrinksTab })));
const ProgressTab = lazy(() => import('./components/ProgressTab').then((m) => ({ default: m.ProgressTab })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));

type Tab = 'today' | 'workouts' | 'recipes' | 'drinks' | 'progress';

const TABS: { id: Tab; label: string; title: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', title: 'HealthTrack', icon: Sun },
  { id: 'workouts', label: 'Workouts', title: 'Workouts', icon: Dumbbell },
  { id: 'recipes', label: 'Recipes', title: 'Recipes', icon: UtensilsCrossed },
  { id: 'drinks', label: 'Drinks', title: 'Drinks', icon: Droplets },
  { id: 'progress', label: 'Progress', title: 'Progress', icon: TrendingUp },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadState();
    const withWeeks = { ...loaded, weeklySnapshots: buildAutoWeeklySnapshots(loaded) };
    saveState(withWeeks);
    return withWeeks;
  });
  const [tab, setTab] = useState<Tab>('today');
  const [showSettings, setShowSettings] = useState(false);
  const firedRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<AppState>(state);
  const snapshotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the ref in sync with the latest committed state so the debounced
  // snapshot rebuild always operates on fresh data.
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Rebuild auto weekly snapshots from the latest state and persist once.
  const flushSnapshots = () => {
    const s = {
      ...stateRef.current,
      weeklySnapshots: buildAutoWeeklySnapshots(stateRef.current),
    };
    saveState(s);
    setState(s);
    snapshotTimer.current = null;
  };

  const updateState = (fn: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = fn(prev);
      // Persist immediately without the expensive snapshot rebuild so the UI
      // stays responsive on every keystroke/toggle.
      saveState(next);
      return next;
    });
    // Debounce snapshot rebuild so rapid changes coalesce into one write.
    if (snapshotTimer.current) clearTimeout(snapshotTimer.current);
    snapshotTimer.current = setTimeout(flushSnapshots, 300);
  };

  // Avoid setState after unmount.
  useEffect(() => {
    return () => {
      if (snapshotTimer.current) clearTimeout(snapshotTimer.current);
    };
  }, []);

  // Apply System / Light / Dark theme
  useEffect(() => {
    const apply = () => {
      const dark =
        state.theme === 'dark' ||
        (state.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.theme]);

  // Local 5-minute-before and start-time notifications while app is open
  useEffect(() => {
    if (!state.notificationsEnabled || typeof Notification === 'undefined') return;
    const check = () => {
      if (Notification.permission !== 'granted') return;
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const dayTag = now.toISOString().slice(0, 10);
      for (const h of state.habits) {
        if (!h.notify || !isScheduledOn(h, now)) continue;
        const preKey = `${dayTag}-${h.id}-pre`;
        const startKey = `${dayTag}-${h.id}-start`;
        if (mins === h.startMinutes - 5 && !firedRef.current.has(preKey)) {
          firedRef.current.add(preKey);
          new Notification(`In 5 min: ${h.title}`, {
            body: `${formatMinutes(h.startMinutes)}–${formatMinutes(h.endMinutes)} · ${h.details}`,
          });
        } else if (mins === h.startMinutes && !firedRef.current.has(startKey)) {
          firedRef.current.add(startKey);
          new Notification(h.title, { body: `Starting now. ${h.details}` });
        }
      }
    };
    check();
    const id = window.setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [state.habits, state.notificationsEnabled]);

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="row" style={{ gap: 10 }}>
          {tab === 'today' && (
            <img src="./icon-192.png" alt="HealthTrack" width={30} height={30} style={{ borderRadius: 8 }} />
          )}
          <h1>{activeTab.title}</h1>
        </div>
        <button className="icon-btn" aria-label="Settings" onClick={() => setShowSettings(true)}>
          <Settings size={19} />
        </button>
      </header>

      <main>
        <Suspense fallback={<div className="content"><div className="card muted">Loading…</div></div>}>
          {tab === 'today' && <TodayTab state={state} updateState={updateState} />}
          {tab === 'workouts' && <WorkoutsTab state={state} updateState={updateState} />}
          {tab === 'recipes' && <RecipesTab state={state} updateState={updateState} />}
          {tab === 'drinks' && <DrinksTab state={state} updateState={updateState} />}
          {tab === 'progress' && <ProgressTab state={state} updateState={updateState} />}
        </Suspense>
      </main>

      <nav className="tab-bar" aria-label="Main navigation">
        <div className="tab-bar-inner">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={`tab-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={21} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showSettings && (
        <Suspense fallback={null}>
          <SettingsModal
            state={state}
            updateState={updateState}
            onClose={() => setShowSettings(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
