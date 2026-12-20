import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Flame,
  HeartHandshake,
  Leaf,
  Search,
  Sparkles,
  Star,
  Sun,
  Utensils,
  X,
} from 'lucide-react';
import {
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
  getMealHighlights,
  getSeasonBracket,
  resolveSeasonalVegetable,
  resolveSnacksBeverage2,
} from '../utils/cycle';

interface MessFoodLiveProps {
  weekOffset: 0 | 7;
  seasonOverride: SeasonBracket | 'auto';
  onSearchBlur: () => void;
  onOpenInfo: () => void;
}

type CuisineFilter = 'all' | 'north' | 'south';

interface SwiggyMenuItem {
  id: string;
  name: string;
  subtitle?: string;
  description?: string;
  image: string;
  pillLabel: string;
  pillTone?: 'veg' | 'north' | 'sweet';
  bestseller?: boolean;
  seasonalKey?: string;
  allSeasons?: Record<SeasonBracket, string> | null;
}

interface SwiggyCategory {
  id: string;
  title: string;
  items: SwiggyMenuItem[];
}

const MEAL_ORDER: MealId[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

const BASE_URL = import.meta.env.BASE_URL;

const SHORT_MEAL_TITLE: Record<MealId, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Evening Snacks',
  dinner: 'Dinner',
};

const BESTSELLER_KEYWORDS = [
  'paneer',
  'biryani',
  'samosa',
  'vada',
  'gulab jamun',
  'halwa',
  'chhole',
  'rajma',
  'prantha',
  'pav',
  'manchurian',
  'noodles',
];

function isBestsellerDish(name: string): boolean {
  const lower = name.toLowerCase();
  return BESTSELLER_KEYWORDS.some((kw) => lower.includes(kw));
}

export function MessFoodLive({
  weekOffset,
  seasonOverride,
  onSearchBlur,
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
  const [cuisineFilter, setCuisineFilter] = useState<CuisineFilter>(() => {
    try {
      const saved = localStorage.getItem('unihelp_cuisine_filter');
      if (saved === 'north' || saved === 'south' || saved === 'all') return saved;
    } catch {
      // ignore
    }
    return 'all';
  });

  const [browsedSelection, setBrowsedSelection] = useState<{
    dayIndex: number;
    meal: MealId;
  } | null>(null);
  const [collapsedCats, setCollapsedCats] = useState<Record<string, boolean>>({});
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
  const todayMenu = useMemo(
    () => getDayMenuByIndex(todayCycleIndex),
    [todayCycleIndex],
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

  const handleCuisineChange = (val: CuisineFilter) => {
    setCuisineFilter(val);
    try {
      localStorage.setItem('unihelp_cuisine_filter', val);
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

  const toggleCategory = (catId: string) => {
    setCollapsedCats((prev) => ({ ...prev, [catId]: !prev[catId] }));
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

  // Quick highlight deal card for Tonight's Dinner or Tomorrow's Breakfast
  const quickDeal = useMemo(() => {
    if (liveStatus.meal === 'dinner' && liveStatus.dayOffset === 0) {
      const tomIdx = (todayCycleIndex + 1) % 14;
      const tomDay = getDayMenuByIndex(tomIdx);
      return {
        title: `Tomorrow's Breakfast (${tomDay.label})`,
        sub: getMealHighlights(tomDay, 'breakfast', activeSeason).join(' • '),
        dayIndex: tomIdx,
        meal: 'breakfast' as MealId,
      };
    }
    return {
      title: `Tonight's Dinner (${todayMenu.label})`,
      sub: getMealHighlights(todayMenu, 'dinner', activeSeason).join(' • '),
      dayIndex: todayCycleIndex,
      meal: 'dinner' as MealId,
    };
  }, [liveStatus.meal, liveStatus.dayOffset, todayCycleIndex, todayMenu, activeSeason]);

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

  // Build authentic Swiggy Menu Categories for the selected Day & Meal
  const menuCategories = useMemo<SwiggyCategory[]>(() => {
    if (selectedMeal === 'breakfast') {
      const bf = selectedDay.breakfast;
      const cats: SwiggyCategory[] = [];

      if (cuisineFilter !== 'south') {
        cats.push({
          id: 'bf-north',
          title: 'North & Combo Specials',
          items: [
            {
              id: 'bf-1',
              name: bf.item1North,
              subtitle: `Served with ${bf.item1Accompaniment}`,
              description: 'Freshly prepared North Indian breakfast staple.',
              image: `${BASE_URL}images/north_breakfast.jpg`,
              pillLabel: 'North',
              pillTone: 'north',
              bestseller: isBestsellerDish(bf.item1North),
            },
            {
              id: 'bf-2',
              name: bf.item2,
              subtitle: bf.item2Accompaniment
                ? `with ${bf.item2Accompaniment}`
                : 'Served hot',
              description: 'Breakfast combo counter item.',
              image: `${BASE_URL}images/breakfast.jpg`,
              pillLabel: 'Combo',
              pillTone: 'north',
              bestseller: isBestsellerDish(bf.item2),
            },
          ],
        });
      }

      if (cuisineFilter !== 'north') {
        cats.push({
          id: 'bf-south',
          title: 'South Indian Special',
          items: [
            {
              id: 'bf-3',
              name: bf.item3South,
              subtitle: `Served with ${bf.item3Accompaniment}`,
              description: 'Authentic South Indian morning special.',
              image: `${BASE_URL}images/south_breakfast.jpg`,
              pillLabel: 'South',
              pillTone: 'veg',
              bestseller: isBestsellerDish(bf.item3South),
            },
          ],
        });
      }

      const healthyItems: SwiggyMenuItem[] = [
        {
          id: 'bf-bread',
          name: `${bf.bread} with ${bf.jam}`,
          subtitle: bf.butter ? `Includes Butter (${bf.butter})` : 'Fresh bread counter',
          image: `${BASE_URL}images/healthy_sides.jpg`,
          pillLabel: 'Bread',
          pillTone: 'veg',
        },
        {
          id: 'bf-bev',
          name: bf.hotBeverages.join(' • '),
          subtitle: 'Morning hot beverages',
          image: `${BASE_URL}images/breakfast.jpg`,
          pillLabel: 'Hot',
          pillTone: 'north',
        },
      ];

      if (bf.healthyOption) {
        healthyItems.unshift({
          id: 'bf-healthy',
          name: bf.healthyOption,
          subtitle: 'Healthy Option (Item 4)',
          image: `${BASE_URL}images/healthy_sides.jpg`,
          pillLabel: 'Healthy',
          pillTone: 'veg',
        });
      }

      if (bf.fruits) {
        healthyItems.push({
          id: 'bf-fruit',
          name: bf.fruits,
          subtitle: 'Fresh Morning Fruit',
          image: `${BASE_URL}images/healthy_sides.jpg`,
          pillLabel: 'Fruit',
          pillTone: 'veg',
          bestseller: true,
        });
      }

      cats.push({
        id: 'bf-sides',
        title: 'Healthy, Bread & Beverages',
        items: healthyItems,
      });

      return cats;
    }

    if (selectedMeal === 'snacks') {
      const sn = selectedDay.snacks;
      const bev2 = resolveSnacksBeverage2(sn.beverage2, now);
      return [
        {
          id: 'sn-main',
          title: 'Evening Snacks',
          items: [
            {
              id: 'sn-1',
              name: sn.snack,
              subtitle: sn.accompaniment
                ? `Served with ${sn.accompaniment}`
                : 'Served hot at snack counter',
              image: `${BASE_URL}images/snacks.jpg`,
              pillLabel: 'Snack',
              pillTone: 'north',
              bestseller: isBestsellerDish(sn.snack),
            },
          ],
        },
        {
          id: 'sn-bev',
          title: 'Tea & Beverages',
          items: [
            {
              id: 'sn-2',
              name: `${sn.beverage1} & ${bev2.served}`,
              subtitle:
                bev2.isCoffeeOverride && bev2.summerDrink
                  ? `Oct–Mar rule: Coffee served instead of ${bev2.summerDrink} (Apr–Sep)`
                  : 'Evening tea & beverage counter',
              image: `${BASE_URL}images/breakfast.jpg`,
              pillLabel: 'Hot',
              pillTone: 'north',
            },
          ],
        },
      ];
    }

    const isLunch = selectedMeal === 'lunch';
    const mealData = isLunch ? selectedDay.lunch : selectedDay.dinner;
    const cats: SwiggyCategory[] = [];

    if (cuisineFilter !== 'south') {
      const northVeg = resolveSeasonalVegetable(
        selectedDay.id,
        isLunch ? 'lunch' : 'dinner',
        'north',
        mealData.north.mainVeg,
        activeSeason,
      );
      cats.push({
        id: 'main-north',
        title: 'North Indian Special',
        items: [
          {
            id: 'n-dal',
            name: mealData.north.lentils,
            subtitle: 'North Indian Lentils / Gravy',
            image: `${BASE_URL}images/${isLunch ? 'lunch' : 'dinner'}.jpg`,
            pillLabel: 'Dal',
            pillTone: 'north',
            bestseller: isBestsellerDish(mealData.north.lentils),
          },
          {
            id: 'n-veg',
            name: northVeg.displayValue,
            subtitle: 'Main Vegetable Curry',
            image: `${BASE_URL}images/${isLunch ? 'lunch' : 'dinner'}.jpg`,
            pillLabel: northVeg.isSeasonal ? 'Seasonal' : 'North',
            pillTone: 'north',
            bestseller: isBestsellerDish(northVeg.displayValue),
            seasonalKey: northVeg.isSeasonal
              ? `${selectedDay.id}:${isLunch ? 'lunch' : 'dinner'}:north`
              : undefined,
            allSeasons: northVeg.allSeasons,
          },
          {
            id: 'n-rice',
            name: mealData.north.stapleCarbs,
            subtitle: 'North Indian Rice / Pulao',
            image: `${BASE_URL}images/${isLunch ? 'lunch' : 'dinner'}.jpg`,
            pillLabel: 'Rice',
            pillTone: 'north',
            bestseller: isBestsellerDish(mealData.north.stapleCarbs),
          },
        ],
      });
    }

    if (cuisineFilter !== 'north') {
      const southVeg = resolveSeasonalVegetable(
        selectedDay.id,
        isLunch ? 'lunch' : 'dinner',
        'south',
        mealData.south.mainVeg,
        activeSeason,
      );
      cats.push({
        id: 'main-south',
        title: 'South Indian Special',
        items: [
          {
            id: 's-dal',
            name: mealData.south.lentils,
            subtitle: 'Sambhar / Rasam / Pappu',
            image: `${BASE_URL}images/south_breakfast.jpg`,
            pillLabel: 'South',
            pillTone: 'veg',
          },
          {
            id: 's-veg',
            name: southVeg.displayValue,
            subtitle: 'South Indian Main Vegetable',
            image: `${BASE_URL}images/south_breakfast.jpg`,
            pillLabel: southVeg.isSeasonal ? 'Seasonal' : 'South',
            pillTone: 'veg',
            seasonalKey: southVeg.isSeasonal
              ? `${selectedDay.id}:${isLunch ? 'lunch' : 'dinner'}:south`
              : undefined,
            allSeasons: southVeg.allSeasons,
          },
          {
            id: 's-rice',
            name: mealData.south.stapleCarbs,
            subtitle: 'South Indian Rice / Biryani',
            image: `${BASE_URL}images/${isLunch ? 'lunch' : 'dinner'}.jpg`,
            pillLabel: 'Rice',
            pillTone: 'veg',
            bestseller: isBestsellerDish(mealData.south.stapleCarbs),
          },
        ],
      });
    }

    const sideItems: SwiggyMenuItem[] = [
      {
        id: 'side-bread',
        name: mealData.breads,
        subtitle: `Served with ${mealData.accompaniment}`,
        image: `${BASE_URL}images/healthy_sides.jpg`,
        pillLabel: 'Breads',
        pillTone: 'veg',
      },
    ];

    if (isLunch) {
      sideItems.push({
        id: 'side-raita',
        name: selectedDay.lunch.curdOrRaita,
        subtitle: 'Fresh Curd / Raita Counter',
        image: `${BASE_URL}images/healthy_sides.jpg`,
        pillLabel: 'Curd',
        pillTone: 'veg',
      });
    } else {
      sideItems.push({
        id: 'side-dessert',
        name: selectedDay.dinner.dessert,
        subtitle: 'Tonight’s Sweet Dish',
        image: `${BASE_URL}images/dinner.jpg`,
        pillLabel: 'Sweet',
        pillTone: 'sweet',
        bestseller: true,
      });
    }

    cats.push({
      id: 'main-sides',
      title: isLunch ? 'Breads, Raita & Sides' : 'Breads, Salad & Dessert',
      items: sideItems,
    });

    return cats;
  }, [selectedMeal, selectedDay, cuisineFilter, now, activeSeason]);

  return (
    <div className="swiggy-layout">
      {/* LEFT MAIN SWIGGY MENU COLUMN */}
      <div className="menu-column">
        {/* Swiggy Restaurant Header Card */}
        <section className="restaurant-header-wrap" aria-label="Mess Live Status">
          <div className="restaurant-title-bar">
            <h2 className="restaurant-name">
              {isViewingLiveTarget
                ? `Boys Hostel Mess — ${SHORT_MEAL_TITLE[selectedMeal]}`
                : `${selectedDay.label} — ${SHORT_MEAL_TITLE[selectedMeal]}`}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {!isViewingLiveTarget && (
                <button
                  type="button"
                  className="small-btn active"
                  onClick={handleBackToLive}
                >
                  Back to Live
                </button>
              )}
              <button
                type="button"
                className="small-btn"
                onClick={handleCopyMenu}
              >
                {copiedFlag ? <Check size={13} /> : <Copy size={13} />}
                {copiedFlag ? 'Copied!' : 'Share Menu'}
              </button>
            </div>
          </div>

          <div
            className={`restaurant-card ${
              isClosingSoon
                ? 'is-urgent'
                : liveStatus.mode === 'live'
                  ? 'is-live'
                  : ''
            }`}
          >
            <div className="restaurant-top-row">
              <div className="rating-status-row">
                <div className="status-line">
                  <span
                    className={`swiggy-rating-pill ${
                      isClosingSoon
                        ? 'urgent'
                        : liveStatus.mode === 'live'
                          ? 'live'
                          : ''
                    }`}
                  >
                    {isClosingSoon ? (
                      <>
                        <AlertTriangle size={12} />
                        Closing Soon
                      </>
                    ) : liveStatus.mode === 'live' ? (
                      '● Live Now'
                    ) : (
                      <>
                        <Clock size={12} />
                        Up Next
                      </>
                    )}
                  </span>
                  <span>
                    {SHORT_MEAL_TITLE[liveStatus.meal]} • {liveStatus.targetDay.label}
                  </span>
                </div>
                <div className="restaurant-sub">
                  {liveStatus.slot.display} •{' '}
                  {isClosingSoon
                    ? 'Ends strictly soon — rush to the mess hall!'
                    : liveStatus.mode === 'live'
                      ? 'Serving right now in Boys Hostel Mess'
                      : 'Next meal window opening soon'}
                </div>
              </div>

              {/* Segmented Countdown */}
              <div className="flip-timer-group" aria-label="Meal countdown timer">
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
            </div>

            {liveStatus.mode === 'live' && (
              <div className="progress-bar-thin" aria-hidden="true">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${liveStatus.progressPct}%` }}
                />
              </div>
            )}

            {/* Swiggy Deals-Style Quick Peek Strip */}
            <div className="deals-strip">
              <button
                type="button"
                className="deal-pill-card"
                onClick={() => handleSelectMeal(quickDeal.dayIndex, quickDeal.meal)}
              >
                <span className="deal-icon">
                  <Sparkles size={15} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="deal-title">{quickDeal.title}</div>
                  <div className="deal-sub">{quickDeal.sub}</div>
                </div>
              </button>

              <button
                type="button"
                className="deal-pill-card"
                onClick={onOpenInfo}
              >
                <span className="deal-icon">
                  <Utensils size={15} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="deal-title">
                    Cycle Loop: Sat 2 → Sun 1
                  </div>
                  <div className="deal-sub">
                    Today is {todayMenu.label} (Day {todayMenu.index + 1}/14)
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Always-Visible 7-Day Upcoming Strip */}
        <div className="day-strip-box">
          <div className="day-strip-header">
            <span className="section-kicker">
              Next 7 Days • {selectedDay.label} ({selectedSlot.display})
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="small-btn"
                onClick={() => handleSelectDay(selectedDayIndex - 1)}
              >
                <ChevronLeft size={13} />
                Prev
              </button>
              <button
                type="button"
                className="small-btn"
                onClick={() => handleSelectDay(selectedDayIndex + 1)}
              >
                Next
                <ChevronRight size={13} />
              </button>
              {!isViewingLiveTarget && (
                <button
                  type="button"
                  className="small-btn active"
                  onClick={handleBackToLive}
                >
                  Live
                </button>
              )}
            </div>
          </div>

          <div className="day-strip-row">
            {upcoming7Days.map(({ day, offset, dateChip }) => {
              const isSelected = day.index === selectedDayIndex;
              const isToday = offset === 0;
              return (
                <button
                  key={`${day.id}-${offset}`}
                  type="button"
                  className={`day-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectDay(day.index)}
                >
                  <span className="day-pill-name">{day.shortLabel}</span>
                  <span className="day-pill-date">{dateChip}</span>
                  {isToday && <span className="day-pill-today">Today</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Swiggy Search Bar */}
        <div className="swiggy-search-bar">
          <input
            id="swiggy-dish-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onBlur={onSearchBlur}
            placeholder="Search for dishes (e.g. Paneer, Biryani, Samosa, Gulab Jamun)..."
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={17} color="var(--text-muted)" />
            </button>
          ) : (
            <Search size={18} color="var(--text-muted)" />
          )}
        </div>

        {searchQuery.trim().length >= 2 && (
          <div className="search-results-panel">
            {searchMatches.length === 0 ? (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No dishes found matching &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              searchMatches.slice(0, 8).map((hit, idx) => (
                <button
                  key={`${hit.dayIndex}-${hit.meal}-${idx}`}
                  type="button"
                  className="search-hit"
                  onClick={() => {
                    handleSelectMeal(hit.dayIndex, hit.meal);
                    setSearchQuery('');
                  }}
                >
                  <span>
                    <strong>{hit.matchedText}</strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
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

        {/* Swiggy Meal Selector + Veg / Cuisine Filter Chips */}
        <div className="menu-filter-strip">
          <div className="meal-pills-row" role="tablist" aria-label="Meals">
            {MEAL_ORDER.map((mealId) => {
              const isSelected = selectedMeal === mealId;
              const isLive =
                liveStatus.mode === 'live' &&
                selectedDayIndex === liveStatus.targetCycleIndex &&
                liveStatus.meal === mealId;
              return (
                <button
                  key={mealId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`meal-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectMeal(selectedDayIndex, mealId)}
                >
                  {isLive && <span className="chip-live-dot" />}
                  {SHORT_MEAL_TITLE[mealId]}
                </button>
              );
            })}
          </div>

          <div className="cuisine-chips-row">
            <span className="veg-badge-box">
              <span className="veg-square" />
              Pure Veg
            </span>

            {selectedMeal !== 'snacks' &&
              (['all', 'north', 'south'] as CuisineFilter[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`filter-chip ${cuisineFilter === mode ? 'active' : ''}`}
                  onClick={() => handleCuisineChange(mode)}
                >
                  {mode === 'all' ? 'All' : mode === 'north' ? 'North' : 'South'}
                </button>
              ))}
          </div>
        </div>

        {/* SIGNATURE SWIGGY MENU ACCORDION LIST */}
        <div className="swiggy-menu-sections">
          {menuCategories.map((cat, idx) => {
            const isCollapsed = Boolean(collapsedCats[cat.id]);
            return (
              <div key={cat.id}>
                {idx > 0 && <div className="swiggy-section-divider" />}
                <div className="swiggy-category-block">
                  <button
                    type="button"
                    className="swiggy-accordion-head"
                    onClick={() => toggleCategory(cat.id)}
                    aria-expanded={!isCollapsed}
                  >
                    <h3 className="swiggy-category-title">
                      {cat.title} ({cat.items.length})
                    </h3>
                    {isCollapsed ? (
                      <ChevronDown size={20} color="var(--text-muted)" />
                    ) : (
                      <ChevronUp size={20} color="var(--text-muted)" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <div className="swiggy-items-list">
                      {cat.items.map((item) => (
                        <div key={item.id} className="swiggy-dish-row">
                          <div className="swiggy-dish-left">
                            <div className="swiggy-dish-badges">
                              <span className="veg-square" title="Vegetarian" />
                              {item.bestseller && (
                                <span className="bestseller-tag">
                                  <Star size={12} fill="currentColor" />
                                  Popular
                                </span>
                              )}
                              {item.seasonalKey && (
                                <button
                                  type="button"
                                  className="seasonal-tag-btn"
                                  onClick={() =>
                                    setExpandedSeasonalKey(
                                      expandedSeasonalKey === item.seasonalKey
                                        ? null
                                        : (item.seasonalKey ?? null),
                                    )
                                  }
                                >
                                  <Leaf size={11} />
                                  Seasonal (
                                  {activeSeason
                                    ? SEASON_BRACKET_LABELS[activeSeason]
                                    : 'All'}
                                  )
                                </button>
                              )}
                            </div>

                            <h4 className="swiggy-dish-name">{item.name}</h4>

                            {item.seasonalKey &&
                              expandedSeasonalKey === item.seasonalKey &&
                              item.allSeasons && (
                                <div className="season-compare-box">
                                  {(
                                    [
                                      'aug-oct',
                                      'nov-feb',
                                      'mar-may',
                                    ] as SeasonBracket[]
                                  ).map((b) => (
                                    <div
                                      key={b}
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        gap: 12,
                                        fontWeight:
                                          b === activeSeason ? 800 : 500,
                                        color:
                                          b === activeSeason
                                            ? 'var(--swiggy)'
                                            : 'var(--text-secondary)',
                                      }}
                                    >
                                      <span>{SEASON_BRACKET_LABELS[b]}</span>
                                      <span>{item.allSeasons?.[b]}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                            {item.subtitle && (
                              <div className="swiggy-dish-sub">{item.subtitle}</div>
                            )}

                            {item.description && (
                              <div className="swiggy-dish-desc">
                                {item.description}
                              </div>
                            )}
                          </div>

                          <div className="swiggy-dish-right">
                            <img
                              className="swiggy-dish-photo"
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                            />
                            <span
                              className={`swiggy-photo-pill ${item.pillTone ?? 'veg'}`}
                            >
                              {item.pillLabel}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT SIDEBAR: MESS TIMINGS & SERVICES */}
      <aside className="swiggy-sidebar" aria-label="Mess Timings and Services">
        <div>
          <div className="sidebar-head">
            <h3 className="sidebar-title">Mess Timings</h3>
            <button
              type="button"
              className={`small-btn ${manualHolidayMode ? 'active' : ''}`}
              onClick={toggleHolidayMode}
            >
              <Sun size={11} />
              {now.getDay() === 0
                ? 'Sunday'
                : manualHolidayMode
                  ? 'Holiday: ON'
                  : 'Holiday'}
            </button>
          </div>

          <div>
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
                  className="timing-item"
                  onClick={() => handleSelectMeal(todayCycleIndex, slot.meal)}
                >
                  <div>
                    <div className="timing-title">{slot.shortLabel}</div>
                    <div className="timing-range">{slot.display}</div>
                    {isEnding && (
                      <div className="timing-urgent">
                        Closes in {minsLeft} min
                      </div>
                    )}
                  </div>
                  <span
                    className={`state-pill ${
                      isEnding ? 'urgent' : isLiveSlot ? 'live' : ''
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
          <div className="sidebar-head">
            <h3 className="sidebar-title">Student Services</h3>
            <button type="button" className="small-btn" onClick={onOpenInfo}>
              UMS Path
            </button>
          </div>

          <div>
            <button type="button" className="service-btn" onClick={onOpenInfo}>
              <span className="service-ico">
                <Backpack size={14} />
              </span>
              <div>
                <div className="service-label">Packed Breakfast Option</div>
                <div className="service-desc">Opt via UMS Special Food Services</div>
              </div>
            </button>

            <button type="button" className="service-btn" onClick={onOpenInfo}>
              <span className="service-ico">
                <Utensils size={14} />
              </span>
              <div>
                <div className="service-label">Academic Lunch Box Delivery</div>
                <div className="service-desc">Delivered near academic blocks</div>
              </div>
            </button>

            <button type="button" className="service-btn" onClick={onOpenInfo}>
              <span className="service-ico">
                <HeartHandshake size={14} />
              </span>
              <div>
                <div className="service-label">Soft Food &amp; Satvik Meals</div>
                <div className="service-desc">Recovery &amp; fasting support</div>
              </div>
            </button>

            <button type="button" className="service-btn" onClick={onOpenInfo}>
              <span className="service-ico">
                <Flame size={14} />
              </span>
              <div>
                <div className="service-label">Warm Water Facility</div>
                <div className="service-desc">Available at mess during winters</div>
              </div>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
