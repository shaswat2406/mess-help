import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  HeartHandshake,
  Search,
  Sparkles,
  Sun,
  Utensils,
  X,
} from 'lucide-react';
import {
  MESS_TIMINGS,
  SEASON_BRACKET_LABELS,
  type DayMenu,
  type MealId,
  type MealTimingSlot,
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
  getMealHighlights,
  getSeasonBracket,
  resolveSeasonalVegetable,
  resolveSnacksBeverage2,
} from '../utils/cycle';

interface MessFoodLiveProps {
  weekOffset: 0 | 7;
  seasonOverride: SeasonBracket | 'auto';
  searchOpen: boolean;
  onToggleSearch: () => void;
  onOpenInfo: () => void;
}

const MEAL_ORDER: MealId[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

const BASE_URL = import.meta.env.BASE_URL;

const MEAL_IMAGES: Record<MealId, string> = {
  breakfast: `${BASE_URL}images/breakfast.jpg`,
  lunch: `${BASE_URL}images/lunch.jpg`,
  snacks: `${BASE_URL}images/snacks.jpg`,
  dinner: `${BASE_URL}images/dinner.jpg`,
};

const SHORT_MEAL_TITLE: Record<MealId, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Evening Snacks',
  dinner: 'Dinner',
};

export function MessFoodLive({
  weekOffset,
  seasonOverride,
  searchOpen,
  onToggleSearch,
  onOpenInfo,
}: MessFoodLiveProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [manualHolidayMode, setManualHolidayMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('unihelp_holiday_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [browsedSelection, setBrowsedSelection] = useState<{
    dayIndex: number;
    meal: MealId;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSeasonalKey, setExpandedSeasonalKey] = useState<string | null>(
    null,
  );
  const [copiedFlag, setCopiedFlag] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const liveStatus = useMemo(
    () => getLiveMealStatus(now, weekOffset, manualHolidayMode),
    [now, weekOffset, manualHolidayMode],
  );

  const selectedDayIndex = browsedSelection
    ? browsedSelection.dayIndex
    : liveStatus.targetCycleIndex;
  const selectedMeal = browsedSelection
    ? browsedSelection.meal
    : liveStatus.meal;

  const todayCycleIndex = useMemo(
    () => getCycleIndexForDate(now, weekOffset),
    [now, weekOffset],
  );
  const autoSeason = useMemo(() => getSeasonBracket(now), [now]);
  const activeSeason: SeasonBracket | null =
    seasonOverride === 'auto' ? autoSeason : seasonOverride;

  const selectedDay: DayMenu = useMemo(
    () => getDayMenuByIndex(selectedDayIndex),
    [selectedDayIndex],
  );

  const toggleHolidayMode = () => {
    const next = !manualHolidayMode;
    setManualHolidayMode(next);
    try {
      localStorage.setItem('unihelp_holiday_mode', String(next));
    } catch {
      // ignore
    }
  };

  const handleSelectDay = (index: number) => {
    const normalized = ((index % 14) + 14) % 14;
    setBrowsedSelection({ dayIndex: normalized, meal: selectedMeal });
  };

  const handleSelectMeal = (dayIndex: number, meal: MealId) => {
    setBrowsedSelection({ dayIndex, meal });
  };

  const handleBackToLive = () => {
    setBrowsedSelection(null);
  };

  const selectedDayIsHoliday =
    selectedDay.weekdayIndex === 0 || manualHolidayMode;
  const selectedDayTimings = selectedDayIsHoliday
    ? MESS_TIMINGS.holiday
    : MESS_TIMINGS.working;
  const selectedSlot = selectedDayTimings.find((t) => t.meal === selectedMeal)!;

  const isViewingLiveTarget =
    selectedDayIndex === liveStatus.targetCycleIndex &&
    selectedMeal === liveStatus.meal;

  const countdown = useMemo(
    () => getCountdownParts(liveStatus.secondsRemaining),
    [liveStatus.secondsRemaining],
  );

  const isClosingSoon =
    liveStatus.mode === 'live' && liveStatus.secondsRemaining <= 15 * 60;
  const timerStr = `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`;

  // Determine the next meal slot after liveStatus.slot for the banner subtitle
  const nextAfterLive = useMemo(() => {
    const idx = MEAL_ORDER.indexOf(liveStatus.meal);
    if (idx < 3) {
      const nextSlot = liveStatus.todayTimings[idx + 1];
      return `${nextSlot.shortLabel} starts at ${nextSlot.display.split('–')[0].trim()}`;
    }
    return 'Next: Tomorrow Breakfast';
  }, [liveStatus.meal, liveStatus.todayTimings]);

  // Build "COMING UP NEXT" list (always shows upcoming meals including Dinner when earlier in the day!)
  const comingUpMeals = useMemo(() => {
    const list: Array<{
      day: DayMenu;
      slot: MealTimingSlot;
      isTomorrow: boolean;
    }> = [];

    const startIdx = MEAL_ORDER.indexOf(liveStatus.meal);
    const baseDayIdx = liveStatus.targetCycleIndex;

    // Next 2 meals in sequence (looping cleanly across midnight & Saturday 2 -> Sunday 1)
    for (let step = 1; step <= 3; step++) {
      const totalPos = startIdx + step;
      const mealOffsetDays = Math.floor(totalPos / 4);
      const mealIdx = totalPos % 4;
      const targetIdx = (baseDayIdx + mealOffsetDays) % 14;
      const day = getDayMenuByIndex(targetIdx);
      const isHol = day.weekdayIndex === 0 || manualHolidayMode;
      const slot = (isHol ? MESS_TIMINGS.holiday : MESS_TIMINGS.working)[mealIdx];

      list.push({
        day,
        slot,
        isTomorrow: liveStatus.dayOffset + mealOffsetDays > 0,
      });
    }
    return list;
  }, [liveStatus.meal, liveStatus.targetCycleIndex, liveStatus.dayOffset, manualHolidayMode]);

  const upcoming7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, offset) => {
      const idx = (todayCycleIndex + offset) % 14;
      const day = getDayMenuByIndex(idx);
      const calDate = getCalendarDateForCycleIndex(now, todayCycleIndex, idx);
      return {
        day,
        offset,
        dateChip: calDate.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
      };
    });
  }, [now, todayCycleIndex]);

  const searchMatches = useMemo(
    () => findUpcomingMatches(searchQuery, now, todayCycleIndex, activeSeason),
    [searchQuery, now, todayCycleIndex, activeSeason],
  );

  const handleCopyMenu = async () => {
    const text = formatMealForShare(
      selectedDay,
      selectedMeal,
      now,
      activeSeason,
      selectedSlot.display,
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFlag(true);
      window.setTimeout(() => setCopiedFlag(false), 1800);
    } catch {
      // ignore
    }
  };

  const formatSummaryLines = (day: DayMenu, meal: MealId): string[] => {
    if (meal === 'breakfast') {
      return [
        `${day.breakfast.item1North} • ${day.breakfast.item2}`,
        `${day.breakfast.item3South} • ${day.breakfast.bread}`,
        day.breakfast.fruits
          ? `Fruit: ${day.breakfast.fruits} • Tea & Coffee`
          : `Tea, Coffee${day.breakfast.healthyOption ? ` • ${day.breakfast.healthyOption}` : ''}`,
      ];
    }
    if (meal === 'snacks') {
      const bev2 = resolveSnacksBeverage2(day.snacks.beverage2, now);
      return [
        `${day.snacks.snack}${day.snacks.accompaniment ? ` with ${day.snacks.accompaniment}` : ''}`,
        `${day.snacks.beverage1} • ${bev2.served}`,
      ];
    }
    if (meal === 'lunch') {
      const nVeg = resolveSeasonalVegetable(day.id, 'lunch', 'north', day.lunch.north.mainVeg, activeSeason).displayValue;
      const sVeg = resolveSeasonalVegetable(day.id, 'lunch', 'south', day.lunch.south.mainVeg, activeSeason).displayValue;
      return [
        `${day.lunch.north.lentils} • ${nVeg}`,
        `${day.lunch.south.stapleCarbs} • ${sVeg} • ${day.lunch.breads}`,
        `${day.lunch.curdOrRaita} • ${day.lunch.accompaniment}`,
      ];
    }
    const nVeg = resolveSeasonalVegetable(day.id, 'dinner', 'north', day.dinner.north.mainVeg, activeSeason).displayValue;
    const sVeg = resolveSeasonalVegetable(day.id, 'dinner', 'south', day.dinner.south.mainVeg, activeSeason).displayValue;
    return [
      `${nVeg} • ${day.dinner.north.lentils}`,
      `${day.dinner.south.stapleCarbs} • ${sVeg} • ${day.dinner.breads}`,
      `Dessert: ${day.dinner.dessert} • ${day.dinner.accompaniment}`,
    ];
  };

  const renderSeasonalBadge = (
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
    const open = expandedSeasonalKey === key;

    return (
      <span>
        <strong>{resolved.displayValue}</strong>{' '}
        <button
          type="button"
          className="mini-badge seasonal"
          onClick={() => setExpandedSeasonalKey(open ? null : key)}
          title="Click to compare Aug-Oct / Nov-Feb / Mar-May"
        >
          Seasonal ({activeSeason ? SEASON_BRACKET_LABELS[activeSeason] : 'All'})
        </button>
        {open && resolved.allSeasons && (
          <div
            style={{
              marginTop: 6,
              padding: '6px 8px',
              borderRadius: 8,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              fontSize: '0.72rem',
            }}
          >
            {(['aug-oct', 'nov-feb', 'mar-may'] as SeasonBracket[]).map((b) => (
              <div
                key={b}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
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

  const renderBento2x2 = () => {
    if (selectedMeal === 'breakfast') {
      const bf = selectedDay.breakfast;
      return (
        <div className="bento-2x2">
          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/north_breakfast.jpg`}
                  alt="North Indian Breakfast"
                />
                <h4 className="sub-food-title">North Indian</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge veg">Veg</span>
                <span className="mini-badge north">North</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">{bf.item1North}</div>
              <div className="sub-food-line">{bf.item2}</div>
              <div className="sub-food-meta">
                {bf.item1Accompaniment}
                {bf.item2Accompaniment ? ` • ${bf.item2Accompaniment}` : ''}
              </div>
            </div>
          </div>

          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/south_breakfast.jpg`}
                  alt="South Indian Breakfast"
                />
                <h4 className="sub-food-title">South Indian</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge veg">Veg</span>
                <span className="mini-badge south">South</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">{bf.item3South}</div>
              <div className="sub-food-meta">{bf.item3Accompaniment}</div>
            </div>
          </div>

          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/healthy_sides.jpg`}
                  alt="Healthy and Sides"
                />
                <h4 className="sub-food-title">Healthy &amp; Sides</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge veg">Healthy</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">
                {bf.healthyOption || `${bf.bread} & ${bf.jam}`}
              </div>
              <div className="sub-food-line">
                {bf.healthyOption
                  ? `${bf.bread} • ${bf.jam}`
                  : bf.butter
                    ? `Butter (${bf.butter})`
                    : 'Served fresh'}
              </div>
              {bf.fruits && (
                <div className="sub-food-line">Fruit: {bf.fruits}</div>
              )}
            </div>
          </div>

          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/breakfast.jpg`}
                  alt="Hot Beverages"
                />
                <h4 className="sub-food-title">Beverages</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge hot">Hot</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">
                {bf.hotBeverages.slice(0, 2).join(' & ')}
              </div>
              {bf.hotBeverages[2] && (
                <div className="sub-food-line">{bf.hotBeverages[2]}</div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (selectedMeal === 'snacks') {
      const sn = selectedDay.snacks;
      const bev2 = resolveSnacksBeverage2(sn.beverage2, now);
      return (
        <div className="bento-2x2">
          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/snacks.jpg`}
                  alt="Evening Snack"
                />
                <h4 className="sub-food-title">Snack Counter</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge veg">Veg</span>
                <span className="mini-badge north">Evening</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">{sn.snack}</div>
              {sn.accompaniment && (
                <div className="sub-food-line">with {sn.accompaniment}</div>
              )}
            </div>
          </div>

          <div className="sub-food-card">
            <div className="sub-food-head">
              <div className="sub-food-head-left">
                <img
                  className="sub-food-thumb"
                  src={`${BASE_URL}images/breakfast.jpg`}
                  alt="Tea and Coffee"
                />
                <h4 className="sub-food-title">Tea &amp; Beverages</h4>
              </div>
              <div className="tags-strip">
                <span className="mini-badge hot">Hot</span>
              </div>
            </div>
            <div className="sub-food-body">
              <div className="sub-food-primary">
                {sn.beverage1} &amp; {bev2.served}
              </div>
              {bev2.isCoffeeOverride && bev2.summerDrink && (
                <div className="sub-food-meta">
                  Oct–Mar Coffee rule (Apr–Sep: {bev2.summerDrink})
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const isLunch = selectedMeal === 'lunch';
    const mealData = isLunch ? selectedDay.lunch : selectedDay.dinner;

    return (
      <div className="bento-2x2">
        <div className="sub-food-card">
          <div className="sub-food-head">
            <div className="sub-food-head-left">
              <img
                className="sub-food-thumb"
                src={isLunch ? `${BASE_URL}images/lunch.jpg` : `${BASE_URL}images/dinner.jpg`}
                alt="North Indian"
              />
              <h4 className="sub-food-title">North Indian</h4>
            </div>
            <div className="tags-strip">
              <span className="mini-badge veg">Veg</span>
              <span className="mini-badge north">North</span>
            </div>
          </div>
          <div className="sub-food-body">
            <div className="sub-food-primary">{mealData.north.lentils}</div>
            <div className="sub-food-line">
              {renderSeasonalBadge(
                isLunch ? 'lunch' : 'dinner',
                'north',
                mealData.north.mainVeg,
              )}
            </div>
            <div className="sub-food-meta">{mealData.north.stapleCarbs}</div>
          </div>
        </div>

        <div className="sub-food-card">
          <div className="sub-food-head">
            <div className="sub-food-head-left">
              <img
                className="sub-food-thumb"
                src={`${BASE_URL}images/south_breakfast.jpg`}
                alt="South Indian"
              />
              <h4 className="sub-food-title">South Indian</h4>
            </div>
            <div className="tags-strip">
              <span className="mini-badge veg">Veg</span>
              <span className="mini-badge south">South</span>
            </div>
          </div>
          <div className="sub-food-body">
            <div className="sub-food-primary">{mealData.south.lentils}</div>
            <div className="sub-food-line">
              {renderSeasonalBadge(
                isLunch ? 'lunch' : 'dinner',
                'south',
                mealData.south.mainVeg,
              )}
            </div>
            <div className="sub-food-meta">{mealData.south.stapleCarbs}</div>
          </div>
        </div>

        <div className="sub-food-card">
          <div className="sub-food-head">
            <div className="sub-food-head-left">
              <img
                className="sub-food-thumb"
                src={`${BASE_URL}images/healthy_sides.jpg`}
                alt="Breads and Salad"
              />
              <h4 className="sub-food-title">Breads &amp; Sides</h4>
            </div>
            <div className="tags-strip">
              <span className="mini-badge veg">Fresh</span>
            </div>
          </div>
          <div className="sub-food-body">
            <div className="sub-food-primary">{mealData.breads}</div>
            {isLunch && (
              <div className="sub-food-line">
                {selectedDay.lunch.curdOrRaita}
              </div>
            )}
            <div className="sub-food-meta">{mealData.accompaniment}</div>
          </div>
        </div>

        <div className="sub-food-card">
          <div className="sub-food-head">
            <div className="sub-food-head-left">
              <img
                className="sub-food-thumb"
                src={isLunch ? `${BASE_URL}images/snacks.jpg` : `${BASE_URL}images/dinner.jpg`}
                alt={isLunch ? 'Curd and Raita' : 'Dessert'}
              />
              <h4 className="sub-food-title">
                {isLunch ? 'Curd / Raita' : 'Dessert'}
              </h4>
            </div>
            <div className="tags-strip">
              <span className={`mini-badge ${isLunch ? 'veg' : 'sweet'}`}>
                {isLunch ? 'Cooler' : 'Sweet'}
              </span>
            </div>
          </div>
          <div className="sub-food-body">
            <div className="sub-food-primary">
              {isLunch ? selectedDay.lunch.curdOrRaita : selectedDay.dinner.dessert}
            </div>
            <div className="sub-food-meta">
              {isLunch
                ? `Served chilled with ${selectedDay.lunch.breads}`
                : 'Served with Dinner'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const activeHeadingText = isViewingLiveTarget
    ? liveStatus.mode === 'live'
      ? `NOW SERVING: ${SHORT_MEAL_TITLE[selectedMeal]}`
      : `UP NEXT: ${SHORT_MEAL_TITLE[selectedMeal]}`
    : `${selectedDay.label}: ${SHORT_MEAL_TITLE[selectedMeal]}`;

  return (
    <div className="dashboard-grid">
      {/* MAIN LEFT AREA */}
      <div className="main-column">
        {/* Top Countdown / Status Alert Banner */}
        <div
          className={`status-alert-banner ${
            isClosingSoon
              ? 'is-urgent'
              : liveStatus.mode === 'live'
                ? 'is-live'
                : ''
          }`}
        >
          <div className="alert-top-line">
            <div className="alert-kicker">
              {isClosingSoon ? (
                <>
                  <AlertTriangle size={14} />
                  <span>
                    {SHORT_MEAL_TITLE[liveStatus.meal]} Closing Soon • {timerStr} Remaining
                  </span>
                </>
              ) : liveStatus.mode === 'live' ? (
                <>
                  <span className="status-dot live" />
                  <span>
                    Now Serving: {SHORT_MEAL_TITLE[liveStatus.meal]} • {timerStr} Remaining
                  </span>
                </>
              ) : (
                <>
                  <Clock size={14} />
                  <span>
                    Up Next: {SHORT_MEAL_TITLE[liveStatus.meal]} ({liveStatus.targetDay.label})
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              className={`small-pill-btn ${searchOpen ? 'active' : ''}`}
              onClick={onToggleSearch}
            >
              <Search size={12} />
              {searchOpen ? 'Close Search' : 'Find Dish'}
            </button>
          </div>

          <div className="alert-main-row">
            <div className="flip-timer-group" aria-label="Live meal countdown">
              <div className="flip-unit">
                <span className="flip-digits">{countdown.hours}</span>
                <span className="flip-label">hrs</span>
              </div>
              <span className="flip-colon">:</span>
              <div className="flip-unit">
                <span className="flip-digits">{countdown.minutes}</span>
                <span className="flip-label">min</span>
              </div>
              <span className="flip-colon">:</span>
              <div className="flip-unit">
                <span className="flip-digits">{countdown.seconds}</span>
                <span className="flip-label">sec</span>
              </div>
            </div>

            <div className="alert-right-info">
              <div className="alert-menu-preview">
                {getMealHighlights(
                  liveStatus.targetDay,
                  liveStatus.meal,
                  activeSeason,
                ).join(' • ')}
              </div>
              <div className="alert-subtext">
                {isClosingSoon
                  ? `Ends strictly at ${liveStatus.slot.display.split('–')[1].trim()} • Rush to the mess hall! (${nextAfterLive})`
                  : liveStatus.mode === 'live'
                    ? `Open until ${liveStatus.slot.display.split('–')[1].trim()} (${nextAfterLive})`
                    : `Starts at ${liveStatus.slot.display.split('–')[0].trim()} • ${liveStatus.targetDay.label}`}
              </div>
            </div>
          </div>

          {liveStatus.mode === 'live' && (
            <div className="alert-progress-track" aria-hidden="true">
              <div
                className="alert-progress-fill"
                style={{ width: `${liveStatus.progressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Always-Visible 7-Day Upcoming Calendar */}
        <div className="schedule-toolbar">
          <div className="week-tabs-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-secondary)',
                }}
              >
                Next 7 Days
              </span>
              <span className="pill">
                {selectedDay.label} • Cycle {selectedDay.index + 1}/14
              </span>
            </div>

            <div className="panel-actions">
              <button
                type="button"
                className="small-pill-btn"
                onClick={() => handleSelectDay(selectedDayIndex - 1)}
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                className="small-pill-btn"
                onClick={() => handleSelectDay(selectedDayIndex + 1)}
              >
                Next
                <ChevronRight size={14} />
              </button>
              {!isViewingLiveTarget && (
                <button
                  type="button"
                  className="small-pill-btn active"
                  onClick={handleBackToLive}
                >
                  Live
                </button>
              )}
            </div>
          </div>

          <div className="day-grid-7">
            {upcoming7Days.map(({ day, offset, dateChip }) => {
              const isSelected = day.index === selectedDayIndex;
              const isToday = offset === 0;

              return (
                <button
                  key={`${day.id}-${offset}`}
                  type="button"
                  className={`day-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectDay(day.index)}
                  title={`${day.label} • ${dateChip}`}
                >
                  <span className="day-btn-name">{day.shortLabel}</span>
                  <span className="day-btn-date">{dateChip}</span>
                  {isToday && <span className="day-btn-today">Today</span>}
                </button>
              );
            })}
          </div>

          {searchOpen && (
            <>
              <div className="search-input-wrap">
                <Search size={15} color="var(--text-muted)" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find any dish across the 14-day cycle (e.g. Paneer, Biryani, Samosa, Gulab Jamun)..."
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {searchQuery.trim().length >= 2 && (
                <div className="search-hits-grid">
                  {searchMatches.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      No dishes found matching &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    searchMatches.slice(0, 8).map((hit, idx) => (
                      <button
                        key={`${hit.dayIndex}-${hit.meal}-${idx}`}
                        type="button"
                        className="search-hit-card"
                        onClick={() => {
                          handleSelectMeal(hit.dayIndex, hit.meal);
                          setSearchQuery('');
                          onToggleSearch();
                        }}
                      >
                        <span>
                          <strong>{hit.matchedText}</strong>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                            {hit.dayLabel} • {hit.mealLabel} ({hit.dateLabel})
                          </div>
                        </span>
                        <span className="pill accent">
                          {hit.daysAway === 0
                            ? 'Today'
                            : hit.daysAway === 1
                              ? 'Tomorrow'
                              : `In ${hit.daysAway}d`}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* 2-Card Split: Active Meal (2x2 Grid) + Coming Up Next */}
        <div className="today-split">
          {/* Primary Meal 2x2 Card */}
          <section className="panel-card" aria-label={activeHeadingText}>
            <div className="panel-head">
              <div>
                <div className="panel-title-row">
                  <span
                    className={`status-dot ${
                      isClosingSoon && isViewingLiveTarget
                        ? 'urgent'
                        : liveStatus.mode === 'live' && isViewingLiveTarget
                          ? 'live'
                          : ''
                    }`}
                  />
                  <h2 className="panel-title">{activeHeadingText}</h2>
                </div>
                <p className="panel-subtitle">
                  {selectedDay.label} • {selectedSlot.display} (Day {selectedDay.index + 1}/14)
                </p>
              </div>

              <div className="panel-actions">
                {!isViewingLiveTarget && (
                  <button
                    type="button"
                    className="small-pill-btn active"
                    onClick={handleBackToLive}
                  >
                    Back to Live
                  </button>
                )}
                <button
                  type="button"
                  className="small-pill-btn"
                  onClick={handleCopyMenu}
                  title="Copy menu to clipboard"
                >
                  {copiedFlag ? <Check size={13} /> : <Copy size={13} />}
                  {copiedFlag ? 'Copied' : 'Share'}
                </button>
              </div>
            </div>

            {/* Quick Meal Tabs inside the Card */}
            <div className="panel-actions" style={{ flexWrap: 'wrap' }}>
              {MEAL_ORDER.map((mealId) => (
                <button
                  key={mealId}
                  type="button"
                  className={`small-pill-btn ${selectedMeal === mealId ? 'active' : ''}`}
                  onClick={() => handleSelectMeal(selectedDayIndex, mealId)}
                >
                  {SHORT_MEAL_TITLE[mealId]}
                </button>
              ))}
            </div>

            {renderBento2x2()}
          </section>

          {/* Coming Up Next Card */}
          <section className="panel-card" aria-label="Coming Up Next">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">COMING UP NEXT</h2>
                <p className="panel-subtitle">
                  Tap any meal to inspect full items
                </p>
              </div>
            </div>

            <div className="upcoming-list">
              {comingUpMeals.map(({ day, slot, isTomorrow }) => {
                const lines = formatSummaryLines(day, slot.meal);
                return (
                  <button
                    key={`${day.id}-${slot.meal}`}
                    type="button"
                    className="upcoming-item-card"
                    onClick={() => handleSelectMeal(day.index, slot.meal)}
                  >
                    <div className="upcoming-item-text">
                      <div className="upcoming-item-head">
                        <Utensils size={13} color="var(--accent)" />
                        <span>
                          {slot.shortLabel} ({slot.display})
                        </span>
                      </div>
                      {isTomorrow && (
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)' }}>
                          Tomorrow • {day.label}
                        </div>
                      )}
                      <div className="upcoming-item-primary">{lines[0]}</div>
                      <div className="upcoming-item-lines">
                        {lines.slice(1).map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                    </div>

                    <img
                      className="upcoming-thumb"
                      src={MEAL_IMAGES[slot.meal]}
                      alt={slot.label}
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* RIGHT SIDEBAR: MESS TIMINGS & QUICK STUDENT SERVICES */}
      <aside className="sidebar-column" aria-label="Mess Timings and Services">
        <div>
          <div className="sidebar-section-title">
            <span>MESS TIMINGS</span>
            <button
              type="button"
              className={`small-pill-btn ${manualHolidayMode ? 'active' : ''}`}
              onClick={toggleHolidayMode}
              style={{ padding: '3px 8px', fontSize: '0.68rem' }}
              title="Switch between Working Days and Sunday/Holiday timings"
            >
              <Sun size={11} />
              {now.getDay() === 0
                ? 'Sunday'
                : manualHolidayMode
                  ? 'Holiday: ON'
                  : 'Holiday'}
            </button>
          </div>

          <div className="timings-list">
            {liveStatus.todayTimings.map((slot) => {
              const startSec = slot.startMin * 60;
              const endSec = slot.endMin * 60;
              const isLiveSlot =
                liveStatus.currentTotalSeconds >= startSec &&
                liveStatus.currentTotalSeconds < endSec;
              const isEnding =
                isLiveSlot && endSec - liveStatus.currentTotalSeconds <= 15 * 60;
              const isDone = liveStatus.currentTotalSeconds >= endSec;
              const minsLeft = Math.ceil(
                (endSec - liveStatus.currentTotalSeconds) / 60,
              );

              return (
                <button
                  key={slot.meal}
                  type="button"
                  className="timing-row"
                  onClick={() => handleSelectMeal(todayCycleIndex, slot.meal)}
                >
                  <div>
                    <div className="timing-meal-name">{slot.shortLabel}:</div>
                    <div className="timing-hours">{slot.display}</div>
                    {isEnding && (
                      <div className="timing-closing-note">
                        Closes in {minsLeft} min
                      </div>
                    )}
                  </div>

                  <span
                    className={`status-chip ${
                      isEnding ? 'ending' : isLiveSlot ? 'live' : ''
                    }`}
                  >
                    {isEnding
                      ? 'Ending Soon'
                      : isLiveSlot
                        ? 'Live'
                        : isDone
                          ? 'Done'
                          : 'Upcoming'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="sidebar-section-title">
            <span>QUICK STUDENT SERVICES</span>
            <button
              type="button"
              className="small-pill-btn"
              onClick={onOpenInfo}
              style={{ padding: '3px 8px', fontSize: '0.68rem' }}
            >
              UMS Path
            </button>
          </div>

          <div className="services-list">
            <button
              type="button"
              className="service-link-row"
              onClick={onOpenInfo}
            >
              <span className="service-icon">
                <Backpack size={14} />
              </span>
              <div>
                <div className="service-name">Packed Breakfast Option</div>
                <div className="service-sub">Opt via UMS Special Food Services</div>
              </div>
            </button>

            <button
              type="button"
              className="service-link-row"
              onClick={onOpenInfo}
            >
              <span className="service-icon">
                <Utensils size={14} />
              </span>
              <div>
                <div className="service-name">Academic Lunch Box Delivery</div>
                <div className="service-sub">Delivered near academic blocks</div>
              </div>
            </button>

            <button
              type="button"
              className="service-link-row"
              onClick={onOpenInfo}
            >
              <span className="service-icon">
                <HeartHandshake size={14} />
              </span>
              <div>
                <div className="service-name">Soft Food &amp; Satvik Meals</div>
                <div className="service-sub">Recovery &amp; fasting meal support</div>
              </div>
            </button>

            <button
              type="button"
              className="service-link-row"
              onClick={onOpenInfo}
            >
              <span className="service-icon">
                <Flame size={14} />
              </span>
              <div>
                <div className="service-name">Warm Water Facility</div>
                <div className="service-sub">Available at mess during winters</div>
              </div>
            </button>
          </div>
        </div>

        <div className="sidebar-footnote">
          <Sparkles size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
          Approved by Mess Student Representative Committee. Loop cycles{' '}
          <strong>Saturday 2 → Sunday 1</strong> automatically.
        </div>
      </aside>
    </div>
  );
}
