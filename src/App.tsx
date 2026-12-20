import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Home,
  Info,
  Moon,
  Search,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { MessFoodLive } from './components/MessFoodLive';
import { InfoModal } from './components/InfoModal';
import { DragonLoader } from './components/DragonLoader';
import { type SeasonBracket } from './data/messMenu';
import {
  getCycleIndexForDate,
  getDayMenuByIndex,
  getSeasonBracket,
} from './utils/cycle';

type ThemeMode = 'light' | 'dark';
export type MobileTab = 'today' | 'weekly';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('unihelp_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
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

  const [holidayMode, setHolidayMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('unihelp_holiday_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [mobileTab, setMobileTab] = useState<MobileTab>('today');
  const [searchOpen, setSearchOpen] = useState(false);
  const [seasonOverride, setSeasonOverride] = useState<SeasonBracket | 'auto'>(
    'auto',
  );
  const [infoOpen, setInfoOpen] = useState(false);

  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return localStorage.getItem('unihelp_dragon_seen') !== '1';
    } catch {
      return false;
    }
  });
  const [splashFading, setSplashFading] = useState(false);
  const [inlineSyncing, setInlineSyncing] = useState<boolean>(() => {
    try {
      return localStorage.getItem('unihelp_dragon_seen') === '1';
    } catch {
      return false;
    }
  });

  const dismissSplash = () => {
    try {
      localStorage.setItem('unihelp_dragon_seen', '1');
    } catch {
      // ignore
    }
    setSplashFading(true);
    window.setTimeout(() => {
      setShowSplash(false);
      setSplashFading(false);
    }, 380);
  };

  const replayDragonSplash = () => {
    setInfoOpen(false);
    setSplashFading(false);
    setShowSplash(true);
  };

  useEffect(() => {
    const base = import.meta.env.BASE_URL;
    const criticalImages = [
      `${base}images/hero-bowl.jpg`,
      `${base}images/breakfast.jpg`,
      `${base}images/lunch.jpg`,
      `${base}images/snacks.jpg`,
      `${base}images/dinner.jpg`,
    ];

    const preload = Promise.allSettled([
      document.fonts?.ready ?? Promise.resolve(),
      ...criticalImages.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    ]);

    let cancelled = false;
    if (showSplash && !splashFading) {
      const cap = window.setTimeout(() => {
        if (!cancelled) dismissSplash();
      }, 1150);

      preload.then(() => {
        // Complete smoothly as soon as assets & fonts settle (never artificially stalled)
        window.setTimeout(() => {
          if (!cancelled) dismissSplash();
        }, 120);
      });

      return () => {
        cancelled = true;
        window.clearTimeout(cap);
      };
    }

    if (inlineSyncing) {
      preload.then(() => {
        window.setTimeout(() => {
          if (!cancelled) setInlineSyncing(false);
        }, 250);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [showSplash, splashFading, inlineSyncing]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('unihelp_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (!showSplash) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showSplash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (infoOpen) setInfoOpen(false);
        else if (searchOpen) setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoOpen, searchOpen]);

  const handleWeekOffsetChange = (offset: 0 | 7) => {
    setWeekOffset(offset);
    try {
      localStorage.setItem('unihelp_week_offset', String(offset));
    } catch {
      // ignore
    }
  };

  const toggleHolidayMode = () => {
    setHolidayMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('unihelp_holiday_mode', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const [now] = useState<Date>(() => new Date());
  const todayLabel = useMemo(
    () => getDayMenuByIndex(getCycleIndexForDate(now, weekOffset)).label,
    [now, weekOffset],
  );
  const autoSeason = useMemo(() => getSeasonBracket(now), [now]);

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <div className="brand-bowl-icon" aria-hidden="true">
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <h1 className="brand-title">Mess Help</h1>
              <p className="brand-sub">Boys Hostel · 14&#8209;Day Cycle</p>
            </div>
          </div>

          <div className="topbar-actions">
            <DragonLoader
              variant="inline"
              message={inlineSyncing ? 'Syncing menu...' : 'Mascot'}
              onClickInline={replayDragonSplash}
            />
            <button
              type="button"
              className={`icon-action ${searchOpen ? 'active' : ''}`}
              onClick={() => {
                setMobileTab('today');
                setSearchOpen((prev) => !prev);
              }}
              aria-label="Search dishes"
              aria-expanded={searchOpen}
              title="Search dishes"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className="icon-action"
              onClick={() => setInfoOpen(true)}
              aria-label="Timings, services and settings"
              title="Timings, services and settings"
            >
              <Info size={18} />
            </button>
            <button
              type="button"
              className="icon-action"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="workspace-main">
        <MessFoodLive
          weekOffset={weekOffset}
          seasonOverride={seasonOverride}
          holidayMode={holidayMode}
          searchOpen={searchOpen}
          onCloseSearch={() => setSearchOpen(false)}
          mobileTab={mobileTab}
          onChangeMobileTab={setMobileTab}
        />
      </main>

      <footer className="app-footer">
        Made with ❤️ and late-night Maggi by Shaswat Sinha
      </footer>

      {/* Mobile Native Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`bottom-tab-btn ${mobileTab === 'today' && !searchOpen ? 'active' : ''}`}
          onClick={() => {
            setSearchOpen(false);
            setMobileTab('today');
          }}
        >
          <Home size={19} />
          <span>Today</span>
        </button>
        <button
          type="button"
          className={`bottom-tab-btn ${mobileTab === 'weekly' && !searchOpen ? 'active' : ''}`}
          onClick={() => {
            setSearchOpen(false);
            setMobileTab('weekly');
          }}
        >
          <CalendarDays size={19} />
          <span>Weekly</span>
        </button>
        <button
          type="button"
          className={`bottom-tab-btn ${searchOpen ? 'active' : ''}`}
          onClick={() => {
            setMobileTab('today');
            setSearchOpen((prev) => !prev);
          }}
        >
          <Search size={19} />
          <span>Search</span>
        </button>
        <button
          type="button"
          className={`bottom-tab-btn ${infoOpen ? 'active' : ''}`}
          onClick={() => setInfoOpen(true)}
        >
          <Info size={19} />
          <span>Services</span>
        </button>
      </nav>

      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        weekOffset={weekOffset}
        onChangeWeekOffset={handleWeekOffsetChange}
        seasonOverride={seasonOverride}
        onChangeSeasonOverride={setSeasonOverride}
        autoSeason={autoSeason}
        todayLabel={todayLabel}
        holidayMode={holidayMode}
        onToggleHolidayMode={toggleHolidayMode}
        onReplayIntro={replayDragonSplash}
      />

      {showSplash && (
        <DragonLoader
          variant="splash"
          fading={splashFading}
          onDismiss={dismissSplash}
        />
      )}
    </div>
  );
}
