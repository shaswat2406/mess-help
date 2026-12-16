import { useEffect, useMemo, useState } from 'react';
import { Calendar, Moon, Sun, UtensilsCrossed } from 'lucide-react';
import { MessFoodLive } from './components/MessFoodLive';
import { InfoModal } from './components/InfoModal';
import { type SeasonBracket } from './data/messMenu';
import {
  getCycleIndexForDate,
  getDayMenuByIndex,
  getSeasonBracket,
} from './utils/cycle';

type ThemeMode = 'light' | 'dark';
export type NavTab = 'today' | 'search';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('unihelp_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [weekOffset, setWeekOffset] = useState<0 | 7>(() => {
    try {
      const saved = localStorage.getItem('unihelp_week_offset');
      if (saved === '7') return 7;
    } catch {
      // ignore
    }
    return 0;
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [seasonOverride, setSeasonOverride] = useState<SeasonBracket | 'auto'>(
    'auto',
  );
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('unihelp_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const handleWeekOffsetChange = (offset: 0 | 7) => {
    setWeekOffset(offset);
    try {
      localStorage.setItem('unihelp_week_offset', String(offset));
    } catch {
      // ignore
    }
  };

  const [now] = useState<Date>(() => new Date());
  const todayLabel = useMemo(
    () => getDayMenuByIndex(getCycleIndexForDate(now, weekOffset)).label,
    [now, weekOffset],
  );
  const autoSeason = useMemo(() => getSeasonBracket(now), [now]);
  const formattedToday = useMemo(
    () =>
      now.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    [now],
  );

  return (
    <div className="app-shell">
      <header className="navy-topbar">
        <div className="navy-topbar-inner">
          <div className="brand-block">
            <div className="brand-icon-box" aria-hidden="true">
              <UtensilsCrossed size={19} />
            </div>
            <div>
              <h1 className="brand-title">MESS HELP</h1>
              <p className="brand-subtitle">
                Mess Food Live • Boys Hostel 14-Day Cycle
              </p>
            </div>
          </div>

          <nav className="top-nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`top-nav-btn ${!searchOpen ? 'active' : ''}`}
              onClick={() => {
                setSearchOpen(false);
                setResetSignal((n) => n + 1);
              }}
            >
              Today&apos;s Live
            </button>
            <button
              type="button"
              className={`top-nav-btn ${searchOpen ? 'active' : ''}`}
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              Find Dish
            </button>
            <button
              type="button"
              className="top-nav-btn"
              onClick={() => setInfoOpen(true)}
            >
              Special Services
            </button>
          </nav>

          <div className="top-right-cluster">
            <span className="cycle-status-pill">
              <Calendar size={13} color="#60a5fa" />
              <span>
                {todayLabel} • {formattedToday}
              </span>
            </span>
            <button
              type="button"
              className="nav-icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <MessFoodLive
          key={resetSignal}
          weekOffset={weekOffset}
          seasonOverride={seasonOverride}
          searchOpen={searchOpen}
          onToggleSearch={() => setSearchOpen((prev) => !prev)}
          onOpenInfo={() => setInfoOpen(true)}
        />
      </main>

      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        weekOffset={weekOffset}
        onChangeWeekOffset={handleWeekOffsetChange}
        seasonOverride={seasonOverride}
        onChangeSeasonOverride={setSeasonOverride}
        autoSeason={autoSeason}
        todayLabel={todayLabel}
      />
    </div>
  );
}
