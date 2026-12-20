import { useEffect, useMemo, useState } from 'react';
import {
  Info,
  MapPin,
  Moon,
  Search,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { MessFoodLive } from './components/MessFoodLive';
import { InfoModal } from './components/InfoModal';
import { type SeasonBracket } from './data/messMenu';
import {
  getCycleIndexForDate,
  getDayMenuByIndex,
  getSeasonBracket,
} from './utils/cycle';

type ThemeMode = 'light' | 'dark';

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

  const [searchFocused, setSearchFocused] = useState(false);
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
      <header className="swiggy-topbar">
        <div className="swiggy-topbar-inner">
          <div className="brand-cluster">
            <div className="swiggy-mark" aria-hidden="true">
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <h1 className="brand-name">Mess Help</h1>
              <p className="location-breadcrumb">
                <MapPin size={12} color="var(--swiggy)" />
                <strong>Boys Hostel Mess</strong>
                <span>• {todayLabel} • {formattedToday}</span>
              </p>
            </div>
          </div>

          <nav className="topbar-nav" aria-label="Primary navigation">
            <button
              type="button"
              className="nav-action-link"
              onClick={() => setResetSignal((n) => n + 1)}
            >
              Live Now
            </button>
            <button
              type="button"
              className={`nav-action-link ${searchFocused ? 'active' : ''}`}
              onClick={() => {
                setSearchFocused(true);
                const el = document.getElementById('swiggy-dish-search');
                el?.focus();
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
            >
              <Search size={15} />
              <span>Search</span>
            </button>
            <button
              type="button"
              className="nav-action-link"
              onClick={() => setInfoOpen(true)}
            >
              <Info size={15} />
              <span>Services</span>
            </button>
            <button
              type="button"
              className="theme-icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>
        </div>
      </header>

      <main className="swiggy-main">
        <MessFoodLive
          key={resetSignal}
          weekOffset={weekOffset}
          seasonOverride={seasonOverride}
          onSearchBlur={() => setSearchFocused(false)}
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
