import {
  MESS_CYCLE_DAYS,
  MESS_TIMINGS,
  SEASONAL_VEGETABLES,
  type CuisineType,
  type DayId,
  type DayMenu,
  type MealId,
  type MealTimingSlot,
  type SeasonBracket,
  type SeasonalKey,
} from '../data/messMenu';

// Anchor: Thursday, Dec 17, 2026 is Thursday 2 (index 11 in the 14-day cycle).
const ANCHOR_UTC_MS = Date.UTC(2026, 11, 17); // month 11 = December
const ANCHOR_CYCLE_INDEX = 11; // 'thursday-2'

export function getCycleIndexForDate(date: Date, weekOffset: 0 | 7 = 0): number {
  const localDayUtcMs = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffDays = Math.round((localDayUtcMs - ANCHOR_UTC_MS) / 86_400_000);
  return (((ANCHOR_CYCLE_INDEX + diffDays + weekOffset) % 14) + 14) % 14;
}

export function getDayMenuByIndex(index: number): DayMenu {
  const normalized = ((index % 14) + 14) % 14;
  return MESS_CYCLE_DAYS[normalized];
}

export function getCalendarDateForCycleIndex(
  today: Date,
  todayCycleIndex: number,
  targetCycleIndex: number,
): Date {
  const delta = (((targetCycleIndex - todayCycleIndex) % 14) + 14) % 14;
  const result = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  result.setDate(result.getDate() + delta);
  return result;
}

export function getSeasonBracket(date: Date): SeasonBracket | null {
  const month = date.getMonth();
  if (month >= 7 && month <= 9) return 'aug-oct';
  if (month === 10 || month === 11 || month === 0 || month === 1) return 'nov-feb';
  if (month >= 2 && month <= 4) return 'mar-may';
  return null;
}

export function isSummerDrinkSeason(date: Date): boolean {
  const month = date.getMonth();
  return month >= 3 && month <= 8;
}

export function resolveSnacksBeverage2(
  menuBeverage2: string,
  date: Date,
): {
  served: string;
  summerDrink: string | null;
  isCoffeeOverride: boolean;
} {
  if (menuBeverage2 === 'Coffee') {
    return {
      served: 'Coffee',
      summerDrink: null,
      isCoffeeOverride: false,
    };
  }
  if (isSummerDrinkSeason(date)) {
    return {
      served: menuBeverage2,
      summerDrink: null,
      isCoffeeOverride: false,
    };
  }
  return {
    served: 'Coffee',
    summerDrink: menuBeverage2,
    isCoffeeOverride: true,
  };
}

export function resolveSeasonalVegetable(
  dayId: DayId,
  meal: 'lunch' | 'dinner',
  cuisine: CuisineType,
  rawValue: string,
  season: SeasonBracket | null,
): {
  isSeasonal: boolean;
  displayValue: string;
  allSeasons: Record<SeasonBracket, string> | null;
} {
  if (!rawValue.toLowerCase().includes('seasonal vegetable')) {
    return {
      isSeasonal: false,
      displayValue: rawValue,
      allSeasons: null,
    };
  }

  const key: SeasonalKey = `${dayId}:${meal}:${cuisine}`;
  const entry = SEASONAL_VEGETABLES[key] ?? null;
  if (!entry) {
    return {
      isSeasonal: true,
      displayValue: rawValue,
      allSeasons: null,
    };
  }

  return {
    isSeasonal: true,
    displayValue: season ? entry[season] : `${entry['mar-may']} / Check Notice`,
    allSeasons: entry,
  };
}

export function getMealHighlights(
  day: DayMenu,
  meal: MealId,
  season: SeasonBracket | null,
): string[] {
  if (meal === 'breakfast') {
    return [
      day.breakfast.item1North,
      day.breakfast.item3South,
      day.breakfast.fruits ?? day.breakfast.item2,
    ];
  }
  if (meal === 'snacks') {
    return [
      day.snacks.snack + (day.snacks.accompaniment ? ` + ${day.snacks.accompaniment}` : ''),
      day.snacks.beverage1,
    ];
  }
  if (meal === 'lunch') {
    const northVeg = resolveSeasonalVegetable(
      day.id,
      'lunch',
      'north',
      day.lunch.north.mainVeg,
      season,
    ).displayValue;
    return [day.lunch.north.lentils, northVeg, day.lunch.south.stapleCarbs];
  }
  const northVeg = resolveSeasonalVegetable(
    day.id,
    'dinner',
    'north',
    day.dinner.north.mainVeg,
    season,
  ).displayValue;
  return [northVeg, day.dinner.south.stapleCarbs, day.dinner.dessert];
}

export function getAllDishStringsForDay(
  day: DayMenu,
  season: SeasonBracket | null,
): string[] {
  const lunchN = resolveSeasonalVegetable(day.id, 'lunch', 'north', day.lunch.north.mainVeg, season).displayValue;
  const lunchS = resolveSeasonalVegetable(day.id, 'lunch', 'south', day.lunch.south.mainVeg, season).displayValue;
  const dinnerN = resolveSeasonalVegetable(day.id, 'dinner', 'north', day.dinner.north.mainVeg, season).displayValue;
  const dinnerS = resolveSeasonalVegetable(day.id, 'dinner', 'south', day.dinner.south.mainVeg, season).displayValue;

  return [
    day.breakfast.item1North,
    day.breakfast.item2,
    day.breakfast.item3South,
    day.breakfast.healthyOption ?? '',
    day.breakfast.fruits ?? '',
    day.lunch.north.lentils,
    lunchN,
    day.lunch.north.stapleCarbs,
    day.lunch.south.lentils,
    lunchS,
    day.lunch.south.stapleCarbs,
    day.lunch.curdOrRaita,
    day.lunch.breads,
    day.snacks.snack,
    day.dinner.north.lentils,
    dinnerN,
    day.dinner.north.stapleCarbs,
    day.dinner.south.lentils,
    dinnerS,
    day.dinner.south.stapleCarbs,
    day.dinner.breads,
    day.dinner.dessert,
  ].filter(Boolean);
}

export interface CravingMatch {
  dayIndex: number;
  dayLabel: string;
  meal: MealId;
  mealLabel: string;
  matchedText: string;
  daysAway: number;
  dateLabel: string;
}

export function findUpcomingMatches(
  query: string,
  today: Date,
  todayCycleIndex: number,
  season: SeasonBracket | null,
): CravingMatch[] {
  const terms = query
    .trim()
    .toLowerCase()
    .split('|')
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  if (terms.length === 0) return [];

  const matchesText = (txt: string) => {
    const lower = txt.toLowerCase();
    return terms.some((t) => lower.includes(t));
  };

  const results: CravingMatch[] = [];

  for (let offset = 0; offset < 14; offset++) {
    const dayIndex = (todayCycleIndex + offset) % 14;
    const day = getDayMenuByIndex(dayIndex);
    const calDate = getCalendarDateForCycleIndex(today, todayCycleIndex, dayIndex);
    const dateLabel = calDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });

    const bfItems = [
      day.breakfast.item1North,
      day.breakfast.item2,
      day.breakfast.item3South,
      day.breakfast.healthyOption,
      day.breakfast.fruits,
    ].filter((x): x is string => Boolean(x));

    const bfHit = bfItems.find(matchesText);
    if (bfHit) {
      results.push({
        dayIndex,
        dayLabel: day.label,
        meal: 'breakfast',
        mealLabel: 'Breakfast',
        matchedText: bfHit,
        daysAway: offset,
        dateLabel,
      });
    }

    const lunchN = resolveSeasonalVegetable(day.id, 'lunch', 'north', day.lunch.north.mainVeg, season).displayValue;
    const lunchS = resolveSeasonalVegetable(day.id, 'lunch', 'south', day.lunch.south.mainVeg, season).displayValue;
    const lunchItems = [
      day.lunch.north.lentils,
      lunchN,
      day.lunch.north.stapleCarbs,
      day.lunch.south.lentils,
      lunchS,
      day.lunch.south.stapleCarbs,
      day.lunch.curdOrRaita,
      day.lunch.breads,
    ];
    const lunchHit = lunchItems.find(matchesText);
    if (lunchHit) {
      results.push({
        dayIndex,
        dayLabel: day.label,
        meal: 'lunch',
        mealLabel: 'Lunch',
        matchedText: lunchHit,
        daysAway: offset,
        dateLabel,
      });
    }

    const snacksItems = [
      day.snacks.snack,
      day.snacks.accompaniment,
      day.snacks.beverage2,
    ].filter((x): x is string => Boolean(x));
    const snacksHit = snacksItems.find(matchesText);
    if (snacksHit) {
      results.push({
        dayIndex,
        dayLabel: day.label,
        meal: 'snacks',
        mealLabel: 'Snacks',
        matchedText: snacksHit,
        daysAway: offset,
        dateLabel,
      });
    }

    const dinnerN = resolveSeasonalVegetable(day.id, 'dinner', 'north', day.dinner.north.mainVeg, season).displayValue;
    const dinnerS = resolveSeasonalVegetable(day.id, 'dinner', 'south', day.dinner.south.mainVeg, season).displayValue;
    const dinnerItems = [
      day.dinner.north.lentils,
      dinnerN,
      day.dinner.north.stapleCarbs,
      day.dinner.south.lentils,
      dinnerS,
      day.dinner.south.stapleCarbs,
      day.dinner.breads,
      day.dinner.dessert,
    ];
    const dinnerHit = dinnerItems.find(matchesText);
    if (dinnerHit) {
      results.push({
        dayIndex,
        dayLabel: day.label,
        meal: 'dinner',
        mealLabel: 'Dinner',
        matchedText: dinnerHit,
        daysAway: offset,
        dateLabel,
      });
    }
  }

  return results;
}

export function formatMealForShare(
  day: DayMenu,
  meal: MealId,
  now: Date,
  season: SeasonBracket | null,
  timingDisplay: string,
): string {
  const titleMap: Record<MealId, string> = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    snacks: 'Evening Snacks',
    dinner: 'Dinner',
  };

  const lines = [`Mess Help — ${day.label} ${titleMap[meal]} (${timingDisplay})`];

  if (meal === 'breakfast') {
    const bf = day.breakfast;
    lines.push(`• North: ${bf.item1North} (${bf.item1Accompaniment})`);
    lines.push(
      `• Combo: ${bf.item2}${bf.item2Accompaniment ? ` (${bf.item2Accompaniment})` : ''}`,
    );
    lines.push(`• South: ${bf.item3South} (${bf.item3Accompaniment})`);
    if (bf.healthyOption) lines.push(`• Healthy: ${bf.healthyOption}`);
    if (bf.fruits) lines.push(`• Fruit: ${bf.fruits}`);
    lines.push(`• Sides: ${bf.bread}, ${bf.jam}, ${bf.hotBeverages.join(', ')}`);
  } else if (meal === 'snacks') {
    const sn = day.snacks;
    const bev2 = resolveSnacksBeverage2(sn.beverage2, now);
    lines.push(
      `• Snack: ${sn.snack}${sn.accompaniment ? ` + ${sn.accompaniment}` : ''}`,
    );
    lines.push(`• Drinks: ${sn.beverage1}, ${bev2.served}`);
  } else if (meal === 'lunch') {
    const ln = day.lunch;
    const nVeg = resolveSeasonalVegetable(day.id, 'lunch', 'north', ln.north.mainVeg, season).displayValue;
    const sVeg = resolveSeasonalVegetable(day.id, 'lunch', 'south', ln.south.mainVeg, season).displayValue;
    lines.push(`• North: ${ln.north.lentils}, ${nVeg}, ${ln.north.stapleCarbs}`);
    lines.push(`• South: ${ln.south.lentils}, ${sVeg}, ${ln.south.stapleCarbs}`);
    lines.push(`• Sides: ${ln.breads}, ${ln.curdOrRaita}, ${ln.accompaniment}`);
  } else {
    const dn = day.dinner;
    const nVeg = resolveSeasonalVegetable(day.id, 'dinner', 'north', dn.north.mainVeg, season).displayValue;
    const sVeg = resolveSeasonalVegetable(day.id, 'dinner', 'south', dn.south.mainVeg, season).displayValue;
    lines.push(`• North: ${dn.north.lentils}, ${nVeg}, ${dn.north.stapleCarbs}`);
    lines.push(`• South: ${dn.south.lentils}, ${sVeg}, ${dn.south.stapleCarbs}`);
    lines.push(`• Sides: ${dn.breads}, ${dn.accompaniment}`);
    lines.push(`• Dessert: ${dn.dessert}`);
  }

  return lines.join('\n');
}

export interface LiveMealStatus {
  mode: 'live' | 'upcoming';
  meal: MealId;
  slot: MealTimingSlot;
  dayOffset: 0 | 1;
  targetCycleIndex: number;
  targetDay: DayMenu;
  secondsRemaining: number;
  progressPct: number;
  todayTimings: MealTimingSlot[];
  isTodayHolidaySchedule: boolean;
  currentTotalSeconds: number;
}

export function getLiveMealStatus(
  now: Date,
  weekOffset: 0 | 7 = 0,
  manualHolidayMode = false,
): LiveMealStatus {
  const todayCycleIndex = getCycleIndexForDate(now, weekOffset);
  const isSunday = now.getDay() === 0;
  const isTodayHolidaySchedule = isSunday || manualHolidayMode;
  const todayTimings = isTodayHolidaySchedule
    ? MESS_TIMINGS.holiday
    : MESS_TIMINGS.working;

  const currentTotalSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const slot of todayTimings) {
    const startSec = slot.startMin * 60;
    const endSec = slot.endMin * 60;
    if (currentTotalSeconds >= startSec && currentTotalSeconds < endSec) {
      const elapsed = currentTotalSeconds - startSec;
      const total = endSec - startSec;
      return {
        mode: 'live',
        meal: slot.meal,
        slot,
        dayOffset: 0,
        targetCycleIndex: todayCycleIndex,
        targetDay: getDayMenuByIndex(todayCycleIndex),
        secondsRemaining: endSec - currentTotalSeconds,
        progressPct: Math.min(100, Math.max(0, (elapsed / total) * 100)),
        todayTimings,
        isTodayHolidaySchedule,
        currentTotalSeconds,
      };
    }
  }

  for (const slot of todayTimings) {
    const startSec = slot.startMin * 60;
    if (currentTotalSeconds < startSec) {
      return {
        mode: 'upcoming',
        meal: slot.meal,
        slot,
        dayOffset: 0,
        targetCycleIndex: todayCycleIndex,
        targetDay: getDayMenuByIndex(todayCycleIndex),
        secondsRemaining: startSec - currentTotalSeconds,
        progressPct: 0,
        todayTimings,
        isTodayHolidaySchedule,
        currentTotalSeconds,
      };
    }
  }

  const tomorrowCycleIndex = (todayCycleIndex + 1) % 14;
  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const isTomorrowHoliday = tomorrowDate.getDay() === 0 || manualHolidayMode;
  const tomorrowBreakfast = (
    isTomorrowHoliday ? MESS_TIMINGS.holiday : MESS_TIMINGS.working
  )[0];
  const tomorrowStartSec = 24 * 3600 + tomorrowBreakfast.startMin * 60;

  return {
    mode: 'upcoming',
    meal: 'breakfast',
    slot: tomorrowBreakfast,
    dayOffset: 1,
    targetCycleIndex: tomorrowCycleIndex,
    targetDay: getDayMenuByIndex(tomorrowCycleIndex),
    secondsRemaining: tomorrowStartSec - currentTotalSeconds,
    progressPct: 0,
    todayTimings,
    isTodayHolidaySchedule,
    currentTotalSeconds,
  };
}

export function getCountdownParts(totalSeconds: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  return {
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
    seconds: seconds.toString().padStart(2, '0'),
  };
}
