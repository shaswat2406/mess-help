import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Flame,
  Leaf,
  Moon,
  Search,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import { type MobileTab } from '../App';
import {
  MESS_CYCLE_DAYS,
  MESS_TIMINGS,
  SEASON_BRACKET_LABELS,
  type DayMenu,
  type MealId,
  type SeasonBracket,
} from '../data/messMenu';
import {
  findUpcomingMatches,
  formatMealForShare,
  getCalendarDateForCycleIndex,
  getCountdownParts,
  getCycleIndexForDate,
  getDayMenuByIndex,
  getLiveMealStatus,
  getSeasonBracket,
  resolveSeasonalVegetable,
  resolveSnacksBeverage2,
} from '../utils/cycle';

interface MessFoodLiveProps {
  weekOffset: 0 | 7;
  seasonOverride: SeasonBracket | 'auto';
  holidayMode: boolean;
  searchOpen: boolean;
  onCloseSearch: () => void;
  mobileTab: MobileTab;
  onChangeMobileTab: (tab: MobileTab) => void;
}

type CuisineFilter = 'all' | 'north' | 'south';

const BASE_URL = import.meta.env.BASE_URL;

const MEAL_TITLES: Record<MealId, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Snacks',
  dinner: 'Dinner',
};

const MEAL_ART: Record<MealId, string> = {
  breakfast: `${BASE_URL}images/breakfast.jpg`,
  lunch: `${BASE_URL}images/lunch.jpg`,
  snacks: `${BASE_URL}images/snacks.jpg`,
  dinner: `${BASE_URL}images/dinner.jpg`,
};

const HERO_BOWL_ART = `${BASE_URL}images/hero-bowl.jpg`;

function formatCompactTiming(display: string): string {
  const m = display.match(
    /^0?(\d{1,2}:\d{2})\s*(AM|PM)\s*–\s*0?(\d{1,2}:\d{2})\s*(AM|PM)$/i,
  );
  if (!m) return display;
  const [, t1, p1, t2, p2] = m;
  const s1 = p1.toLowerCase();
  const s2 = p2.toLowerCase();
  return s1 === s2 ? `${t1} – ${t2} ${s2}` : `${t1} ${s1} – ${t2} ${s2}`;
}

function highlightMatch(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-mark">
        {text.slice(idx, idx + trimmed.length)}
      </mark>
      {text.slice(idx + trimmed.length)}
    </>
  );
}

export function MessFoodLive({
  weekOffset,
  seasonOverride,
  holidayMode,
  searchOpen,
  onCloseSearch,
  mobileTab,
  onChangeMobileTab,
}: MessFoodLiveProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [cuisineFilter, setCuisineFilter] = useState<CuisineFilter>(() => {
    try {
      const saved = localStorage.getItem('unihelp_cuisine_filter');
      if (saved === 'north' || saved === 'south' || saved === 'all') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'all';
  });

  const [browsedDayIndex, setBrowsedDayIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSeasonalKey, setExpandedSeasonalKey] = useState<string | null>(
    null,
  );
  const [copiedFlag, setCopiedFlag] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (browsedDayIndex === null) return;
    const el = document.getElementById(`date-chip-${browsedDayIndex}`);
    el?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  }, [browsedDayIndex]);

  const liveStatus = useMemo(
    () => getLiveMealStatus(now, weekOffset, holidayMode),
    [now, weekOffset, holidayMode],
  );

  const todayCycleIndex = useMemo(
    () => getCycleIndexForDate(now, weekOffset),
    [now, weekOffset],
  );

  const selectedDayIndex =
    browsedDayIndex !== null ? browsedDayIndex : liveStatus.targetCycleIndex;

  const selectedDay: DayMenu = useMemo(
    () => getDayMenuByIndex(selectedDayIndex),
    [selectedDayIndex],
  );

  const [weeklyTab, setWeeklyTab] = useState<1 | 2>(() => selectedDay.weekNumber);

  const autoSeason = useMemo(() => getSeasonBracket(now), [now]);
  const activeSeason: SeasonBracket | null =
    seasonOverride === 'auto' ? autoSeason : seasonOverride;

  const selectedDayIsHoliday = selectedDay.weekdayIndex === 0 || holidayMode;
  const selectedDayTimings = selectedDayIsHoliday
    ? MESS_TIMINGS.holiday
    : MESS_TIMINGS.working;

  const isViewingLiveDay = selectedDayIndex === liveStatus.targetCycleIndex;

  const selectedDate = useMemo(
    () => getCalendarDateForCycleIndex(now, todayCycleIndex, selectedDayIndex),
    [now, todayCycleIndex, selectedDayIndex],
  );

  const selectedDateFormatted = useMemo(
    () =>
      selectedDate.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    [selectedDate],
  );

  const countdown = useMemo(
    () => getCountdownParts(liveStatus.secondsRemaining),
    [liveStatus.secondsRemaining],
  );

  const isClosingSoon =
    liveStatus.mode === 'live' && liveStatus.secondsRemaining <= 15 * 60;

  const countdownText =
    countdown.hours === '00'
      ? `${countdown.minutes}:${countdown.seconds}`
      : `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`;

  const upcoming7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, offset) => {
      const idx = (todayCycleIndex + offset) % 14;
      const day = getDayMenuByIndex(idx);
      const calDate = getCalendarDateForCycleIndex(now, todayCycleIndex, idx);
      return {
        day,
        offset,
        weekdayShort: calDate.toLocaleDateString('en-IN', { weekday: 'short' }),
        dateNum: calDate.getDate(),
      };
    });
  }, [now, todayCycleIndex]);

  const weeklyListDays = useMemo(() => {
    return MESS_CYCLE_DAYS.filter((d) => d.weekNumber === weeklyTab).map(
      (day) => {
        const calDate = getCalendarDateForCycleIndex(
          now,
          todayCycleIndex,
          day.index,
        );
        return {
          day,
          isToday: day.index === todayCycleIndex,
          formatted: calDate.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          }),
        };
      },
    );
  }, [weeklyTab, now, todayCycleIndex]);

  const weekHighlights = useMemo(() => {
    const days = MESS_CYCLE_DAYS.filter((d) => d.weekNumber === weeklyTab);
    const biryaniDay =
      days.find((d) =>
        `${d.dinner.south.stapleCarbs} ${d.dinner.north.stapleCarbs}`
          .toLowerCase()
          .includes('biryani'),
      ) ?? days[2];
    const remainingDays = days.filter((d) => d.index !== biryaniDay.index);
    const paneerDay =
      remainingDays.find((d) =>
        `${d.dinner.north.mainVeg} ${d.lunch.north.mainVeg}`
          .toLowerCase()
          .includes('paneer'),
      ) ?? remainingDays[remainingDays.length - 1] ?? days[6];

    const pDate = getCalendarDateForCycleIndex(
      now,
      todayCycleIndex,
      paneerDay.index,
    ).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    const bDate = getCalendarDateForCycleIndex(
      now,
      todayCycleIndex,
      biryaniDay.index,
    ).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

    return [
      {
        title: `Special Dinner · ${biryaniDay.dinner.dessert}`,
        sub: bDate,
        dayIndex: biryaniDay.index,
        image: MEAL_ART.dinner,
        forest: false,
      },
      {
        title:
          paneerDay.index === 6
            ? 'Matar Paneer Special'
            : `${paneerDay.dinner.north.mainVeg.split('/')[0].trim()}`,
        sub: pDate,
        dayIndex: paneerDay.index,
        image: MEAL_ART.lunch,
        forest: true,
      },
    ];
  }, [weeklyTab, now, todayCycleIndex]);

  const searchMatches = useMemo(
    () => findUpcomingMatches(searchQuery, now, todayCycleIndex, activeSeason),
    [searchQuery, now, todayCycleIndex, activeSeason],
  );

  const handleCuisineChange = (val: CuisineFilter) => {
    setCuisineFilter(val);
    try {
      localStorage.setItem('unihelp_cuisine_filter', val);
    } catch {
      // ignore
    }
  };

  const handleSelectDay = (index: number) => {
    const norm = ((index % 14) + 14) % 14;
    setBrowsedDayIndex(norm);
  };

  const handleShareDay = async () => {
    const slot = selectedDayTimings.find((t) => t.meal === liveStatus.meal)!;
    const text = formatMealForShare(
      selectedDay,
      liveStatus.meal,
      now,
      activeSeason,
      slot.display,
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFlag(true);
      window.setTimeout(() => setCopiedFlag(false), 1800);
    } catch {
      // ignore
    }
  };

  const renderPeriodIcon = (mealId: MealId) => {
    if (mealId === 'breakfast') return <Sunrise size={19} />;
    if (mealId === 'lunch') return <Sun size={19} />;
    if (mealId === 'snacks') return <Coffee size={19} />;
    return <Moon size={19} />;
  };

  const renderSeasonalLine = (
    meal: 'lunch' | 'dinner',
    cuisine: 'north' | 'south',
    rawValue: string,
  ) => {
    const resolved = resolveSeasonalVegetable(
      selectedDay.id,
      meal,
      cuisine,
      rawValue,
      activeSeason,
    );
    if (!resolved.isSeasonal) return <span>{resolved.displayValue}</span>;

    const key = `${selectedDay.id}:${meal}:${cuisine}`;
    const isOpen = expandedSeasonalKey === key;

    return (
      <span>
        {resolved.displayValue}
        <button
          type="button"
          className="meal-seasonal-link"
          onClick={() => setExpandedSeasonalKey(isOpen ? null : key)}
        >
          <Leaf size={11} />
          Seasonal
        </button>
        {isOpen && resolved.allSeasons && (
          <div className="seasonal-drawer-inline">
            {(['aug-oct', 'nov-feb', 'mar-may'] as SeasonBracket[]).map((b) => (
              <div
                key={b}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontWeight: b === activeSeason ? 700 : 500,
                }}
              >
                <span>{SEASON_BRACKET_LABELS[b]}</span>
                <span>{resolved.allSeasons?.[b]}</span>
              </div>
            ))}
          </div>
        )}
      </span>
    );
  };

  const renderMealItems = (mealId: MealId) => {
    if (mealId === 'breakfast') {
      const bf = selectedDay.breakfast;
      return (
        <div className="meal-items-block">
          {cuisineFilter !== 'south' && (
            <div className="meal-dish-line">
              {bf.item1North} ({bf.item1Accompaniment}) · {bf.item2}
            </div>
          )}
          {cuisineFilter !== 'north' && (
            <div className="meal-dish-line">
              {bf.item3South} ({bf.item3Accompaniment})
              {bf.healthyOption ? ` · ${bf.healthyOption}` : ''}
            </div>
          )}
          <div className="meal-dish-sub">
            {bf.bread}, {bf.jam}
            {bf.butter ? ', Butter' : ''} · {bf.hotBeverages.join(', ')}
            {bf.fruits ? ` · ${bf.fruits}` : ''}
          </div>
        </div>
      );
    }

    if (mealId === 'snacks') {
      const sn = selectedDay.snacks;
      const bev2 = resolveSnacksBeverage2(sn.beverage2, now);
      return (
        <div className="meal-items-block">
          <div className="meal-dish-line">
            {sn.snack}
            {sn.accompaniment ? ` (${sn.accompaniment})` : ''} · {sn.beverage1},{' '}
            {bev2.served}
          </div>
          {bev2.isCoffeeOverride && bev2.summerDrink && (
            <div className="meal-dish-sub">
              Oct–Mar Coffee served instead of {bev2.summerDrink}
            </div>
          )}
        </div>
      );
    }

    const isLunch = mealId === 'lunch';
    const data = isLunch ? selectedDay.lunch : selectedDay.dinner;

    return (
      <div className="meal-items-block">
        {cuisineFilter !== 'south' && (
          <div className="meal-dish-line">
            North: {data.north.lentils} ·{' '}
            {renderSeasonalLine(
              isLunch ? 'lunch' : 'dinner',
              'north',
              data.north.mainVeg,
            )}{' '}
            · {data.north.stapleCarbs}
          </div>
        )}
        {cuisineFilter !== 'north' && (
          <div className="meal-dish-line">
            South: {data.south.lentils} ·{' '}
            {renderSeasonalLine(
              isLunch ? 'lunch' : 'dinner',
              'south',
              data.south.mainVeg,
            )}{' '}
            · {data.south.stapleCarbs}
          </div>
        )}
        <div className="meal-dish-sub">
          {data.breads}
          {isLunch ? `, ${selectedDay.lunch.curdOrRaita}` : ''} ·{' '}
          {data.accompaniment}
          {!isLunch ? ` · Dessert: ${selectedDay.dinner.dessert}` : ''}
        </div>
      </div>
    );
  };

  return (
    <div className="dual-stage">
      {/* LEFT / TODAY'S MENU PANE */}
      <section
        className={`today-pane ${mobileTab !== 'today' ? 'pane-hidden-mobile' : ''}`}
        aria-label="Today's Menu"
      >
        {/* Inline Search Drawer */}
        {searchOpen && (
          <div className="search-drawer-card">
            <div className="search-input-bar">
              <Search size={17} color="#6b5b4e" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any dish across 14 days (Paneer, Biryani, Samosa)..."
                autoFocus
              />
              <button
                type="button"
                onClick={() => (searchQuery ? setSearchQuery('') : onCloseSearch())}
                aria-label={searchQuery ? 'Clear search' : 'Close search'}
                style={{ color: '#4e4237' }}
              >
                <X size={17} />
              </button>
            </div>

            {searchQuery.trim().length >= 2 && (
              <div className="search-results-grid">
                {searchMatches.length === 0 ? (
                  <div style={{ fontSize: '0.84rem', color: '#6b5b4e' }}>
                    No dishes found matching &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  searchMatches.slice(0, 8).map((hit, idx) => (
                    <button
                      key={`${hit.dayIndex}-${hit.meal}-${idx}`}
                      type="button"
                      className="search-hit-card"
                      onClick={() => {
                        handleSelectDay(hit.dayIndex);
                        setSearchQuery('');
                        onCloseSearch();
                      }}
                    >
                      <span style={{ fontWeight: 700, color: '#1d1612' }}>
                        {highlightMatch(hit.matchedText, searchQuery)}
                      </span>
                      <span
                        style={{
                          fontSize: '0.73rem',
                          color: '#6b5b4e',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {hit.dayLabel} · {hit.mealLabel}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Illustrated Hero Header */}
        <div className="hero-header-card">
          <div className="hero-left">
            <h2 className="hero-heading">
              {isViewingLiveDay ? "Today's Menu" : selectedDay.label}
            </h2>
            <div className="hero-date-line">
              {selectedDateFormatted} · {selectedDay.label}
            </div>

            <div className="hero-controls-row">
              <div
                className="filter-seg"
                role="group"
                aria-label="Cuisine filter"
              >
                {(['all', 'north', 'south'] as CuisineFilter[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`filter-seg-btn ${cuisineFilter === mode ? 'active' : ''}`}
                    onClick={() => handleCuisineChange(mode)}
                  >
                    {mode === 'all' ? 'All' : mode === 'north' ? 'North' : 'South'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="hostel-pill copy-pill"
                onClick={handleShareDay}
              >
                {copiedFlag ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedFlag ? 'Copied' : 'Copy'}</span>
              </button>

              {!isViewingLiveDay && (
                <button
                  type="button"
                  className="hostel-pill"
                  style={{
                    background: 'var(--burnt)',
                    color: '#ffffff',
                    borderColor: 'var(--burnt)',
                  }}
                  onClick={() => setBrowsedDayIndex(null)}
                >
                  Back to Today
                </button>
              )}
            </div>
          </div>

          <div className="hero-art-sun">
            <svg
              className="hero-kumo-svg"
              viewBox="0 0 96 48"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 32c-5 0-8-3-8-7s3-7 8-7c2-7 9-11 17-10 6-5 16-4 21 3h10c6 0 11 4 11 9s-4 9-10 9H12z"
                fill="currentColor"
                opacity="0.22"
              />
              <path
                d="M58 14c-3 0-5-2-5-4.5s2-4.5 5-4.5c1.5-4 6.5-5 11-3.5 4-2.5 10-1 12 3.5h6c3.5 0 6 2 6 5s-2.5 4-6 4H58z"
                fill="currentColor"
                opacity="0.28"
              />
            </svg>
            <img
              className="hero-plate-img"
              src={HERO_BOWL_ART}
              alt="Illustrated hostel meal bowl with rising sun motif"
            />
          </div>
        </div>

        {/* 7-Day Parchment Date Strip */}
        <div className="day-strip-wrap">
          <button
            type="button"
            className="date-step-btn"
            onClick={() => handleSelectDay(selectedDayIndex - 1)}
            aria-label="Previous day"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="day-strip-scroll" role="tablist" aria-label="Next 7 days">
            {upcoming7Days.map(({ day, offset, weekdayShort, dateNum }) => {
              const isSelected = day.index === selectedDayIndex;
              return (
                <button
                  key={`${day.id}-${offset}`}
                  id={`date-chip-${day.index}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`date-chip ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectDay(day.index)}
                >
                  <span className="date-chip-day">{weekdayShort}</span>
                  <span className="date-chip-num">{dateNum}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="date-step-btn"
            onClick={() => handleSelectDay(selectedDayIndex + 1)}
            aria-label="Next day"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* 4 Meal Cards (Breakfast, Lunch, Snacks, Dinner) */}
        <div className="meal-cards-stack">
          {selectedDayTimings.map((slot) => {
            const isTargetMeal =
              isViewingLiveDay && liveStatus.meal === slot.meal;
            const isLiveCard = isTargetMeal && liveStatus.mode === 'live';
            const isNextCard =
              isTargetMeal &&
              liveStatus.mode === 'upcoming' &&
              liveStatus.dayOffset === 0;
            const isUrgentCard = isLiveCard && isClosingSoon;

            return (
              <article
                key={slot.meal}
                className={`meal-card period-${slot.meal} ${
                  isUrgentCard
                    ? 'is-urgent'
                    : isLiveCard || isNextCard
                      ? 'is-active'
                      : ''
                }`}
              >
                <div className="meal-period-icon" aria-hidden="true">
                  {renderPeriodIcon(slot.meal)}
                </div>

                <div className="meal-card-body">
                  <div className="meal-title-row">
                    <h3 className="meal-card-title">{MEAL_TITLES[slot.meal]}</h3>
                    <span className="meal-card-time">
                      {formatCompactTiming(slot.display)}
                    </span>
                  </div>

                  {(isLiveCard || isNextCard) && (
                    <div className="serving-status-pill">
                      <span className="serving-dot" aria-hidden="true" />
                      <span>
                        {isUrgentCard
                          ? `Closing in ${countdownText}`
                          : isLiveCard
                            ? `Serving now · ${countdownText} left`
                            : `Up next · in ${countdownText}`}
                      </span>
                    </div>
                  )}

                  {renderMealItems(slot.meal)}
                </div>

                <div className="meal-art-box">
                  <img
                    className="meal-art-img"
                    src={MEAL_ART[slot.meal]}
                    alt={`${MEAL_TITLES[slot.meal]} illustration`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* RIGHT / WEEKLY MENU & HIGHLIGHTS PANE */}
      <aside
        className={`weekly-pane ${mobileTab !== 'weekly' ? 'pane-hidden-mobile' : ''}`}
        aria-label="Weekly Menu"
      >
        <div className="weekly-header">
          <div>
            <h2 className="weekly-title">Weekly Menu</h2>
            <span className="weekly-cycle-label" style={{ color: 'var(--ink-muted)' }}>
              14&#8209;Day Loop
            </span>
          </div>
          <svg
            className="weekly-sakura-lantern"
            viewBox="0 0 110 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 12 C28 16, 62 14, 108 18"
              stroke="var(--ink-muted)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.45"
            />
            <line
              x1="88"
              y1="16"
              x2="88"
              y2="25"
              stroke="var(--ink-muted)"
              strokeWidth="1.4"
              opacity="0.6"
            />
            <rect
              x="76"
              y="25"
              width="24"
              height="28"
              rx="10"
              fill="#f39c2b"
              stroke="var(--burnt-deep)"
              strokeWidth="1.5"
            />
            <path
              d="M77 34 h22 M77 44 h22"
              stroke="var(--burnt-deep)"
              strokeWidth="1"
              opacity="0.65"
            />
            <rect x="82" y="23" width="12" height="3.5" rx="1.5" fill="var(--burnt-deep)" />
            <rect x="82" y="52" width="12" height="3.5" rx="1.5" fill="var(--burnt-deep)" />
            <line x1="88" y1="56" x2="88" y2="62" stroke="var(--burnt)" strokeWidth="1.6" />
            <circle cx="38" cy="14" r="4.5" fill="#e97e6e" opacity="0.82" />
            <circle cx="48" cy="22" r="3.6" fill="#f39f8f" opacity="0.78" />
            <circle cx="24" cy="19" r="3.4" fill="#e97e6e" opacity="0.75" />
            <circle cx="62" cy="12" r="4" fill="#f39f8f" opacity="0.8" />
          </svg>
        </div>

        <div className="week-toggle-pills" role="tablist" aria-label="Cycle week">
          <button
            type="button"
            role="tab"
            aria-selected={weeklyTab === 1}
            className={`week-pill-btn ${weeklyTab === 1 ? 'active' : ''}`}
            onClick={() => setWeeklyTab(1)}
          >
            Week 1
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={weeklyTab === 2}
            className={`week-pill-btn ${weeklyTab === 2 ? 'active' : ''}`}
            onClick={() => setWeeklyTab(2)}
          >
            Week 2
          </button>
        </div>

        <div className="weekly-parchment-list">
          {weeklyListDays.map(({ day, isToday, formatted }) => {
            const isSelected = day.index === selectedDayIndex;
            return (
              <button
                key={day.id}
                type="button"
                className={`weekly-day-row ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  handleSelectDay(day.index);
                  onChangeMobileTab('today');
                }}
              >
                <div className="weekly-day-left">
                  <span className="weekly-day-text">{formatted}</span>
                  {isToday && <span className="today-badge">Today</span>}
                  <span className="weekly-cycle-label">{day.label}</span>
                </div>
                <ChevronRight size={17} color="#6b5b4e" />
              </button>
            );
          })}
        </div>

        <h3 className="highlights-heading">
          <Flame size={18} color="var(--burnt)" />
          <span>This Week Highlights</span>
        </h3>

        <div className="highlights-grid">
          {weekHighlights.map((item) => (
            <button
              key={item.title}
              type="button"
              className="highlight-card"
              onClick={() => {
                handleSelectDay(item.dayIndex);
                onChangeMobileTab('today');
              }}
            >
              <div
                className={`highlight-art-wrap ${item.forest ? 'forest' : ''}`}
              >
                <div className="highlight-art-disc">
                  <img src={item.image} alt={item.title} />
                </div>
              </div>
              <div className="highlight-card-body">
                <div className="highlight-title">{item.title}</div>
                <div className="highlight-sub">{item.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
