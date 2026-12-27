import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sun, Dumbbell, UtensilsCrossed, Droplets, TrendingUp, Settings } from 'lucide-react';
import type { AppState } from './types';
import { loadState, saveState } from './utils/transfer';
import { APP_VERSION } from './version';
import { buildAutoWeeklySnapshots, formatMinutes, isScheduledOn } from './utils/analytics';
import { TodayTab } from './components/TodayTab';
import { WorkoutsTab } from './components/WorkoutsTab';
import { RecipesTab } from './components/RecipesTab';
import { DrinksTab } from './components/DrinksTab';
import { ProgressTab } from './components/ProgressTab';
import { SettingsModal } from './components/SettingsModal';

// Simple error boundary so a render crash in one tab doesn't take down the whole PWA.
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error): { hasError: boolean; error: Error | null } {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card col" style={{ padding: 24, gap: 12 }}>
          <h2 style={{ margin: 0 }}>Something went wrong</h2>
          <p className="muted">{this.state.error?.message ?? 'An unexpected error occurred.'}</p>
          <button
            className="btn btn-primary"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type Tab = 'today' | 'workouts' | 'recipes' | 'drinks' | 'progress' | 'settings';

const TABS: { id: Tab; label: string; title: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', title: 'HealthTrack', icon: Sun },
  { id: 'workouts', label: 'Workouts', title: 'Workouts', icon: Dumbbell },
  { id: 'recipes', label: 'Recipes', title: 'Recipes', icon: UtensilsCrossed },
  { id: 'drinks', label: 'Drinks', title: 'Drinks', icon: Droplets },
  { id: 'progress', label: 'Progress', title: 'Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', title: 'Settings', icon: Settings },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadState();
    return { ...loaded, weeklySnapshots: buildAutoWeeklySnapshots(loaded) };
  });
  const [tab, setTab] = useState<Tab>('today');
  const [storageError, setStorageError] = useState<string | null>(null);
  const [newVersion, setNewVersion] = useState<string | null>(null);
  const firedRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<AppState>(state);
  const snapshotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialSaveDone = useRef(false);

  // Persist migrated/snapshot state after mount so the initial render isn't
  // blocked by a localStorage write — app paints in milliseconds.
  useEffect(() => {
    if (initialSaveDone.current) return;
    initialSaveDone.current = true;
    saveState(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the ref in sync with the latest committed state so the debounced
  // snapshot rebuild always operates on fresh data.
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Rebuild auto weekly snapshots from the latest state and persist once.
  const flushSnapshots = useCallback(() => {
    const s = {
      ...stateRef.current,
      weeklySnapshots: buildAutoWeeklySnapshots(stateRef.current),
    };
    if (!saveState(s)) {
      setStorageError(
        'Local storage is full — some data could not be saved. Export a backup to keep your data safe.'
      );
    }
    setState(s);
    snapshotTimer.current = null;
  }, []);

  // Detect new app version deployed and show update banner (runs once on mount)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const savedVersion = localStorage.getItem('healthtrack_app_version');
    if (savedVersion && savedVersion !== APP_VERSION) {
      setNewVersion(APP_VERSION);
    }
    localStorage.setItem('healthtrack_app_version', APP_VERSION);
  });

  const updateState = (fn: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = fn(prev);
      // Persist immediately without the expensive snapshot rebuild so the UI
      // stays responsive on every keystroke/toggle.
      if (!saveState(next)) {
        setStorageError(
          'Local storage is full — some data could not be saved. Export a backup to keep your data safe.'
        );
      }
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

  // Scroll to top when switching tabs so the new tab starts at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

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
      // Clear fired keys from previous days so notifications fire again daily
      for (const key of firedRef.current) {
        if (!key.startsWith(dayTag + '-')) firedRef.current.delete(key);
      }
      for (const h of state.habits) {
        if (!h.notify || !isScheduledOn(h, now)) continue;
        const preKey = `${dayTag}-${h.id}-pre`;
        const startKey = `${dayTag}-${h.id}-start`;
        if (mins === h.startMinutes - 5 && !firedRef.current.has(preKey)) {
          firedRef.current.add(preKey);
          new Notification(`In 5 min: ${h.title}`, {
            body: `${formatMinutes(h.startMinutes)}–${formatMinutes(h.endMinutes)} · ${h.details}`,
          });
          if ('vibrate' in navigator) navigator.vibrate?.([150, 100, 150]);
        } else if (mins === h.startMinutes && !firedRef.current.has(startKey)) {
          firedRef.current.add(startKey);
          new Notification(h.title, { body: `Starting now. ${h.details}` });
          if ('vibrate' in navigator) navigator.vibrate?.([150, 100, 150]);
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
            <img
              src="./icon-192.png"
              alt="HealthTrack"
              width={30}
              height={30}
              style={{ borderRadius: 8 }}
            />
          )}
          <h1>{activeTab.title}</h1>
        </div>
      </header>

      {storageError && (
        <div
          className="card col"
          style={{
            gap: 8,
            background: 'var(--orange-soft)',
            borderColor: 'var(--orange)',
            marginBottom: 12,
          }}
        >
          <div className="row between">
            <strong style={{ fontSize: 13.5 }}>Storage full</strong>
            <button
              className="btn btn-sm"
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={() => setStorageError(null)}
            >
              Dismiss
            </button>
          </div>
          <div className="small muted">{storageError}</div>
        </div>
      )}
      {newVersion && (
        <div
          className="card col"
          style={{
            gap: 8,
            background: 'var(--blue-soft)',
            borderColor: 'var(--blue)',
            marginBottom: 12,
          }}
        >
          <div className="row between">
            <strong style={{ fontSize: 13.5 }}>New Version Available</strong>
            <button
              className="btn btn-sm"
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={() => {
                setNewVersion(null);
                window.location.reload();
              }}
            >
              Update
            </button>
          </div>
          <div className="small muted">
            HealthTrack v{newVersion} is ready. Tap Update to refresh.
          </div>
        </div>
      )}
      <main>
        <ErrorBoundary>
          {tab === 'today' && <TodayTab state={state} updateState={updateState} />}
          {tab === 'workouts' && <WorkoutsTab state={state} updateState={updateState} />}
          {tab === 'recipes' && <RecipesTab state={state} updateState={updateState} />}
          {tab === 'drinks' && <DrinksTab state={state} updateState={updateState} />}
          {tab === 'progress' && <ProgressTab state={state} updateState={updateState} />}
          {tab === 'settings' && <SettingsModal state={state} updateState={updateState} fullPage />}
        </ErrorBoundary>
      </main>

      <nav className="tab-bar" aria-label="Main navigation">
        <div className="tab-bar-inner">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={`tab-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => {
                  window.scrollTo(0, 0);
                  setTab(t.id);
                }}
              >
                <Icon size={21} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
