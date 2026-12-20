export type DayId =
  | 'sunday-1'
  | 'monday-1'
  | 'tuesday-1'
  | 'wednesday-1'
  | 'thursday-1'
  | 'friday-1'
  | 'saturday-1'
  | 'sunday-2'
  | 'monday-2'
  | 'tuesday-2'
  | 'wednesday-2'
  | 'thursday-2'
  | 'friday-2'
  | 'saturday-2';

export type MealId = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type SeasonBracket = 'aug-oct' | 'nov-feb' | 'mar-may';
export type CuisineType = 'north' | 'south';

export interface BreakfastMenu {
  item1North: string;
  item1Accompaniment: string;
  item2: string;
  item2Accompaniment: string | null;
  item3South: string;
  item3Accompaniment: string;
  healthyOption: string | null;
  bread: string;
  jam: string;
  butter: string | null;
  hotBeverages: string[];
  fruits: string | null;
}

export interface RegionalCuisineBlock {
  lentils: string;
  mainVeg: string;
  stapleCarbs: string;
}

export interface LunchMenu {
  south: RegionalCuisineBlock;
  north: RegionalCuisineBlock;
  curdOrRaita: string;
  breads: string;
  accompaniment: string;
}

export interface SnacksMenu {
  snack: string;
  accompaniment: string | null;
  beverage1: string;
  beverage2: string;
}

export interface DinnerMenu {
  south: RegionalCuisineBlock;
  north: RegionalCuisineBlock;
  breads: string;
  accompaniment: string;
  dessert: string;
}

export interface DayMenu {
  id: DayId;
  index: number; // 0..13
  label: string;
  shortLabel: string;
  weekdayIndex: number; // 0 = Sun .. 6 = Sat
  weekNumber: 1 | 2;
  breakfast: BreakfastMenu;
  lunch: LunchMenu;
  snacks: SnacksMenu;
  dinner: DinnerMenu;
}

export interface MealTimingSlot {
  meal: MealId;
  label: string;
  shortLabel: string;
  startMin: number;
  endMin: number;
  display: string;
}

export const MESS_TIMINGS: {
  working: MealTimingSlot[];
  holiday: MealTimingSlot[];
} = {
  working: [
    {
      meal: 'breakfast',
      label: 'Breakfast',
      shortLabel: 'Breakfast',
      startMin: 7 * 60 + 30,
      endMin: 9 * 60 + 30,
      display: '07:30 AM – 09:30 AM',
    },
    {
      meal: 'lunch',
      label: 'Lunch',
      shortLabel: 'Lunch',
      startMin: 11 * 60 + 30,
      endMin: 15 * 60,
      display: '11:30 AM – 03:00 PM',
    },
    {
      meal: 'snacks',
      label: 'Evening Snacks & Tea',
      shortLabel: 'Snacks',
      startMin: 17 * 60,
      endMin: 18 * 60 + 30,
      display: '05:00 PM – 06:30 PM',
    },
    {
      meal: 'dinner',
      label: 'Dinner',
      shortLabel: 'Dinner',
      startMin: 19 * 60 + 30,
      endMin: 21 * 60 + 30,
      display: '07:30 PM – 09:30 PM',
    },
  ],
  holiday: [
    {
      meal: 'breakfast',
      label: 'Breakfast',
      shortLabel: 'Breakfast',
      startMin: 8 * 60,
      endMin: 10 * 60,
      display: '08:00 AM – 10:00 AM',
    },
    {
      meal: 'lunch',
      label: 'Lunch',
      shortLabel: 'Lunch',
      startMin: 12 * 60 + 30,
      endMin: 15 * 60,
      display: '12:30 PM – 03:00 PM',
    },
    {
      meal: 'snacks',
      label: 'Evening Snacks & Tea',
      shortLabel: 'Snacks',
      startMin: 17 * 60,
      endMin: 18 * 60 + 30,
      display: '05:00 PM – 06:30 PM',
    },
    {
      meal: 'dinner',
      label: 'Dinner',
      shortLabel: 'Dinner',
      startMin: 19 * 60 + 30,
      endMin: 21 * 60 + 30,
      display: '07:30 PM – 09:30 PM',
    },
  ],
};

export const SEASON_BRACKET_LABELS: Record<SeasonBracket, string> = {
  'aug-oct': 'Aug – Oct',
  'nov-feb': 'Nov – Feb',
  'mar-may': 'Mar – May',
};

export type SeasonalKey = `${DayId}:${'lunch' | 'dinner'}:${CuisineType}`;

export const SEASONAL_VEGETABLES: Partial<
  Record<SeasonalKey, Record<SeasonBracket, string>>
> = {
  // North Cuisine — Lunch
  'monday-1:lunch:north': {
    'aug-oct': 'Bhindi Masala',
    'nov-feb': 'Jimikand Matar',
    'mar-may': 'Aloo Beans',
  },
  'wednesday-1:lunch:north': {
    'aug-oct': 'Louki / Tori Lababdar',
    'nov-feb': 'Shalgam Matar',
    'mar-may': 'Ghia Kofta Curry',
  },
  'saturday-1:lunch:north': {
    'aug-oct': 'Arbi Ajwaini Masala',
    'nov-feb': 'Bengan Bhartha / Gobhi Gajar Matar',
    'mar-may': 'Aloo Gobhi Adraki',
  },
  'monday-2:lunch:north': {
    'aug-oct': 'Bhindi Do Pyaza',
    'nov-feb': 'Aloo Gobhi Matar',
    'mar-may': 'Aloo Hara Pyaz',
  },
  'wednesday-2:lunch:north': {
    'aug-oct': 'Nutri Keema Matar',
    'nov-feb': 'Aloo Methi',
    'mar-may': 'Aloo Shimla Mirch',
  },

  // North Cuisine — Dinner
  'monday-2:dinner:north': {
    'aug-oct': 'Aloo Parwal / Shimla Mirch',
    'nov-feb': 'Sarso Saag + Makairoti / Poori',
    'mar-may': 'Karela Aloo Fry',
  },
  'friday-2:dinner:north': {
    'aug-oct': 'Bhindi Masala',
    'nov-feb': 'Palak Corn / Chana',
    'mar-may': 'Ghia Kofta Curry',
  },

  // South Cuisine — Lunch
  'thursday-1:lunch:south': {
    'aug-oct': 'Mix Veg Poriyal',
    'nov-feb': 'Beans Poriyal',
    'mar-may': 'Drumstick Tomato',
  },
  'thursday-2:lunch:south': {
    'aug-oct': 'Beans Tomato Aaloo Curry',
    'nov-feb': 'Palak Corn + Makairoti / Poori',
    'mar-may': 'Drumstick Baigan Matar',
  },

  // South Cuisine — Dinner
  'sunday-1:dinner:south': {
    'aug-oct': 'Zimikand Pulusu',
    'nov-feb': 'Cauliflower Poriyal',
    'mar-may': 'Kundru Masala',
  },
  'friday-1:dinner:south': {
    'aug-oct': 'Bhindi Pulusu',
    'nov-feb': 'Chikkudukaya Curry',
    'mar-may': 'Zimikand Pulusu',
  },
  'sunday-2:dinner:south': {
    'aug-oct': 'Beans Poriyal',
    'nov-feb': 'Cabbage Dum Fry with Chana Dal',
    'mar-may': 'Kundru 65',
  },
  'saturday-2:dinner:south': {
    'aug-oct': 'Arbi Pulusu',
    'nov-feb': 'Turnip Peas Curry',
    'mar-may': 'Beans Dum Fry',
  },
};

export const MESS_CYCLE_DAYS: DayMenu[] = [
  // ======================== WEEK 1 ========================
  {
    id: 'sunday-1',
    index: 0,
    label: 'Sunday 1',
    shortLabel: 'Sun 1',
    weekdayIndex: 0,
    weekNumber: 1,
    breakfast: {
      item1North: 'Stuffed Mix Prantha',
      item1Accompaniment: 'Packed Curd',
      item2: 'Cold Sandwich',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Mysore Bonda',
      item3Accompaniment: 'South Tomato Chutney',
      healthyOption: null,
      bread: 'White Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Kara Kuzhambu',
        mainVeg: 'Cabbage Poriyal',
        stapleCarbs: 'Puliyodharai',
      },
      north: {
        lentils: 'Pindi Chhole',
        mainVeg: 'Aloo Pyaz Masaledar',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Boondi Raita',
      breads: 'Roti and Bhatura',
      accompaniment: 'Pickled Salad',
    },
    snacks: {
      snack: 'Kulcha',
      accompaniment: 'Nutri Gravy',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Mysore Sambhar',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Moong Chhilka Dal',
        mainVeg: 'Matar Nutri',
        stapleCarbs: 'Bhuna Onion Pulao',
      },
      breads: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Gulab Jamun',
    },
  },
  {
    id: 'monday-1',
    index: 1,
    label: 'Monday 1',
    shortLabel: 'Mon 1',
    weekdayIndex: 1,
    weekNumber: 1,
    breakfast: {
      item1North: 'Aloo Prantha',
      item1Accompaniment: 'Pickle',
      item2: 'Veg. Stuffed Toast',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Idli with Sambhar',
      item3Accompaniment: 'Coconut Chutney',
      healthyOption: 'Milk Dalia',
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Mudha Pappu',
        mainVeg: 'Tomato Meal Maker',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Dal Milijuli',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Veg Pulao',
      },
      curdOrRaita: 'Plain Curd',
      breads: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Bread Roll',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Lemon Water',
    },
    dinner: {
      south: {
        lentils: 'Majjiga Pulusu',
        mainVeg: 'Donda Kaya Fry',
        stapleCarbs: 'Soya Biryani',
      },
      north: {
        lentils: 'Yellow Dal Fry',
        mainVeg: 'Palak Paneer / Kadai Paneer',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti and Missi Roti',
      accompaniment: 'Green Salad',
      dessert: 'Semiya Kheer',
    },
  },
  {
    id: 'tuesday-1',
    index: 2,
    label: 'Tuesday 1',
    shortLabel: 'Tue 1',
    weekdayIndex: 2,
    weekNumber: 1,
    breakfast: {
      item1North: 'Poori',
      item1Accompaniment: 'Aloo Curry',
      item2: 'Black Chana Masala',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Tomato Bath',
      item3Accompaniment: 'Peanut Chutney',
      healthyOption: null,
      bread: 'White Bread',
      jam: 'Jam',
      butter: null,
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: 'Banana',
    },
    lunch: {
      south: {
        lentils: 'Vankaya Curry',
        mainVeg: 'Mor Kuzhambu',
        stapleCarbs: 'Lemon Rice',
      },
      north: {
        lentils: 'Rajma',
        mainVeg: 'Mix Veg',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Fruit Raita',
      breads: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Vada Pav',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Beerakaya Pappu',
        mainVeg: 'Vada Curry',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Sabut Masoor Dal',
        mainVeg: 'Mushroom Matar / Methi Malai Matar',
        stapleCarbs: 'Veg Dum Biryani',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Besan Burfi',
    },
  },
  {
    id: 'wednesday-1',
    index: 3,
    label: 'Wednesday 1',
    shortLabel: 'Wed 1',
    weekdayIndex: 3,
    weekNumber: 1,
    breakfast: {
      item1North: 'Kulcha (Toasted)',
      item1Accompaniment: 'Chana / Matar Gravy',
      item2: 'Vermicelli Upma',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Mix Veg Utthapam',
      item3Accompaniment: 'Coconut Chutney',
      healthyOption: 'Vegetable Dalia',
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Tomato Pappu',
        mainVeg: 'Veg 65 / Mirchi Bajji',
        stapleCarbs: 'Bisi Belle Bath',
      },
      north: {
        lentils: 'Yellow Dal Fry',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Jeera Onion Pulao',
      },
      curdOrRaita: 'Lauki Mint Raita',
      breads: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Bombay Sandwich',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Rooh Afza',
    },
    dinner: {
      south: {
        lentils: 'Tamarind Rasam',
        mainVeg: 'Potato Peas Poriyal',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Maah Ki Dal',
        mainVeg: 'Aloo Bengan Chokha',
        stapleCarbs: 'Jeera Rice',
      },
      breads: 'Roti / Litti',
      accompaniment: 'Fryums',
      dessert: 'Rasgulla',
    },
  },
  {
    id: 'thursday-1',
    index: 4,
    label: 'Thursday 1',
    shortLabel: 'Thu 1',
    weekdayIndex: 4,
    weekNumber: 1,
    breakfast: {
      item1North: 'Plain Prantha',
      item1Accompaniment: 'Aloo Bhujia',
      item2: 'Vegetable Macaroni',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Minapa Punugulu',
      item3Accompaniment: 'South Tomato Chutney',
      healthyOption: null,
      bread: 'White Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Pachi Pulusu',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Punjabi Kadhi Pakoda',
        mainVeg: 'Aloo Matar Gravy',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Majjiga Pulusu',
      breads: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Hakka Noodles',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Kandhi Pappu',
        mainVeg: 'Meal Maker Curry',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Dal Palak',
        mainVeg: 'Paneer Do Pyaza',
        stapleCarbs: 'Matar Pulao',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Moong Dal Halwa / Ice Cream',
    },
  },
  {
    id: 'friday-1',
    index: 5,
    label: 'Friday 1',
    shortLabel: 'Fri 1',
    weekdayIndex: 5,
    weekNumber: 1,
    breakfast: {
      item1North: 'Stuffed Mooli / Onion Prantha',
      item1Accompaniment: 'Packed Curd',
      item2: 'Aloo Bonda',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Vegetable Rawa Upma',
      item3Accompaniment: 'Tomato Gojju',
      healthyOption: 'Mix Dal Sprouts',
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee'],
      fruits: 'Mixed Cut Fruits',
    },
    lunch: {
      south: {
        lentils: 'Sambhar',
        mainVeg: 'Bagara Baingan',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Black Chana',
        mainVeg: 'Mix Veg Kofta',
        stapleCarbs: 'Veg Pulao',
      },
      curdOrRaita: 'Mix-Veg Raita',
      breads: 'Roti',
      accompaniment: 'Pickled Salad',
    },
    snacks: {
      snack: 'Bread Pakoda',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Aam Panna',
    },
    dinner: {
      south: {
        lentils: 'Tomato Rasam',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Tomato Rice',
      },
      north: {
        lentils: 'Arhar Dal',
        mainVeg: 'Mix Veg',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti and Ajwain Roti',
      accompaniment: 'Fryums',
      dessert: 'Balushahi',
    },
  },
  {
    id: 'saturday-1',
    index: 6,
    label: 'Saturday 1',
    shortLabel: 'Sat 1',
    weekdayIndex: 6,
    weekNumber: 1,
    breakfast: {
      item1North: 'Soya Paneer Prantha',
      item1Accompaniment: 'Pickle',
      item2: 'Indori Poha',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Medu Vada with Sambhar',
      item3Accompaniment: 'Peanut Chutney',
      healthyOption: null,
      bread: 'White Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: 'Banana',
    },
    lunch: {
      south: {
        lentils: 'Senaga Pappu',
        mainVeg: 'Paruppu Urundai Kulambu',
        stapleCarbs: 'Khuska',
      },
      north: {
        lentils: 'Matar Paneer / Matar Mushroom',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Dahi Bhalla',
      breads: 'Roti',
      accompaniment: 'Green Salad and Imly Chutney',
    },
    snacks: {
      snack: 'Samosa',
      accompaniment: 'Tomato Ketchup',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Vengaya Sambhar (Onion)',
        mainVeg: 'Artikai Vepudu',
        stapleCarbs: 'Soya & Matar Dum Biryani',
      },
      north: {
        lentils: 'Rajma',
        mainVeg: 'Aloo Shimla',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Kheer',
    },
  },

  // ======================== WEEK 2 ========================
  {
    id: 'sunday-2',
    index: 7,
    label: 'Sunday 2',
    shortLabel: 'Sun 2',
    weekdayIndex: 0,
    weekNumber: 2,
    breakfast: {
      item1North: 'Stuffed Mix Prantha',
      item1Accompaniment: 'Pickle',
      item2: 'Mangalore Bajji',
      item2Accompaniment: 'Coriander Coconut Chutney',
      item3South: 'Hot Pongal',
      item3Accompaniment: 'Vegetable Sambhar',
      healthyOption: null,
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Garlic Pepper Rasam',
        mainVeg: 'Gutti Vankaya',
        stapleCarbs: 'Tomato Rice',
      },
      north: {
        lentils: 'Pindi Chhole',
        mainVeg: 'Khatta Meetha Petha',
        stapleCarbs: 'Jeera Rice',
      },
      curdOrRaita: 'Plain Curd',
      breads: 'Roti and Bhatura',
      accompaniment: 'Pickled Onion',
    },
    snacks: {
      snack: 'Veg Coleslaw Sandwich',
      accompaniment: 'Green Chutney',
      beverage1: 'Tea',
      beverage2: 'Tang',
    },
    dinner: {
      south: {
        lentils: 'Thakkali Sambhar',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Hari Moong Dal',
        mainVeg: 'Nutri Chilly',
        stapleCarbs: 'Veg Pulao',
      },
      breads: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Suji Halwa',
    },
  },
  {
    id: 'monday-2',
    index: 8,
    label: 'Monday 2',
    shortLabel: 'Mon 2',
    weekdayIndex: 1,
    weekNumber: 2,
    breakfast: {
      item1North: 'Stuffed Aloo / Mooli Methi Prantha',
      item1Accompaniment: 'Packed Curd',
      item2: 'Vermicelli Upma',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Minapa Punugulu',
      item3Accompaniment: 'South Tomato Chutney',
      healthyOption: 'Moong Sprouts',
      bread: 'White Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Chamagadda Pulusu',
        mainVeg: 'Vegetable Sagu',
        stapleCarbs: 'Curd Rice',
      },
      north: {
        lentils: 'Dal Makhni',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Cucumber / Ghiya Raita',
      breads: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Veg Bajji',
      accompaniment: 'Green Chutney',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Tomato Pappu',
        mainVeg: 'Aloo Gadda Vepudu',
        stapleCarbs: 'Chitranna Rice',
      },
      north: {
        lentils: 'Yellow Moong Dal',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Coconut Laddu',
    },
  },
  {
    id: 'tuesday-2',
    index: 9,
    label: 'Tuesday 2',
    shortLabel: 'Tue 2',
    weekdayIndex: 2,
    weekNumber: 2,
    breakfast: {
      item1North: 'Plain Prantha',
      item1Accompaniment: 'Hing Jeera Aloo (Dry)',
      item2: 'Sweet Dalia',
      item2Accompaniment: null,
      item3South: 'Masala Vegetable Idli',
      item3Accompaniment: 'Coconut Chutney',
      healthyOption: null,
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: 'Banana',
    },
    lunch: {
      south: {
        lentils: 'Drum Stick Sambhar',
        mainVeg: 'Potato 65',
        stapleCarbs: 'Coconut Rice',
      },
      north: {
        lentils: 'Lobia Dal',
        mainVeg: 'Mix Veg',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Mix-Veg Raita',
      breads: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Bhel Poori',
      accompaniment: 'Imly Chutney',
      beverage1: 'Tea',
      beverage2: 'Lemon Water',
    },
    dinner: {
      south: {
        lentils: 'Beerakaya Pappu',
        mainVeg: 'Vegetable Kurma',
        stapleCarbs: 'Hyderabadi Biryani',
      },
      north: {
        lentils: 'Maah Chana Dal',
        mainVeg: 'Paneer Butter Masala',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti and Spinach Roti',
      accompaniment: 'Fryums',
      dessert: 'Gulab Jamun',
    },
  },
  {
    id: 'wednesday-2',
    index: 10,
    label: 'Wednesday 2',
    shortLabel: 'Wed 2',
    weekdayIndex: 3,
    weekNumber: 2,
    breakfast: {
      item1North: 'Poori',
      item1Accompaniment: 'Aloo Chana Curry',
      item2: 'Cold Sandwich',
      item2Accompaniment: 'Pickled Onion',
      item3South: 'Vegetable Rawa Upma',
      item3Accompaniment: 'Tomato Chutney',
      healthyOption: 'Soyaseed Sprouts',
      bread: 'White Bread',
      jam: 'Jam',
      butter: null,
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Tamarind Rasam',
        mainVeg: 'Mushroom Chettinad Curry',
        stapleCarbs: 'Pudina Rice',
      },
      north: {
        lentils: 'Sabut Masoor Dal',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Boondi Raita',
      breads: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Pav',
      accompaniment: 'Bhaji',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Pasi Paruppu Sambar',
        mainVeg: 'Donda Kaya Fry',
        stapleCarbs: 'Puliyodharai',
      },
      north: {
        lentils: 'Rajma Rasila',
        mainVeg: 'Aloo Matar Dry',
        stapleCarbs: 'Veg Pulao',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Besan Barfi',
    },
  },
  {
    id: 'thursday-2',
    index: 11,
    label: 'Thursday 2',
    shortLabel: 'Thu 2',
    weekdayIndex: 4,
    weekNumber: 2,
    breakfast: {
      item1North: 'Missa Prantha',
      item1Accompaniment: 'Pickle',
      item2: 'Vegetable Macaroni',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Idli with Sambhar',
      item3Accompaniment: 'Coconut Chutney',
      healthyOption: null,
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Pappu Charu',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Soya Biryani',
      },
      north: {
        lentils: 'Punjabi Kadhi Pakoda',
        mainVeg: 'Dum Aloo',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Majjiga Pulusu',
      breads: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Kachouri',
      accompaniment: 'Aloo Sabji',
      beverage1: 'Tea',
      beverage2: 'Rooh Afza',
    },
    dinner: {
      south: {
        lentils: 'Senaga Pappu',
        mainVeg: 'Avial',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'White Chana',
        mainVeg: 'Manchurian',
        stapleCarbs: 'Fried Rice / Noodles',
      },
      breads: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Boondi Laddu',
    },
  },
  {
    id: 'friday-2',
    index: 12,
    label: 'Friday 2',
    shortLabel: 'Fri 2',
    weekdayIndex: 5,
    weekNumber: 2,
    breakfast: {
      item1North: 'Plain Prantha',
      item1Accompaniment: 'Soya Paneer Bhurji',
      item2: 'Aloo Bonda',
      item2Accompaniment: 'Coconut Chutney',
      item3South: 'Vermicelli Upma',
      item3Accompaniment: 'Tomato Ketchup',
      healthyOption: null,
      bread: 'White Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee', 'Plain Milk'],
      fruits: 'Mixed Cut Fruits',
    },
    lunch: {
      south: {
        lentils: 'Mysore Sambhar',
        mainVeg: 'Veg 65 / Cabbage 65',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Dal Palak',
        mainVeg: 'Soya Chaap Masala',
        stapleCarbs: 'Jeera Rice',
      },
      curdOrRaita: 'Plain Curd',
      breads: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Dabeli',
      accompaniment: 'Imly Chutney',
      beverage1: 'Tea',
      beverage2: 'Coffee',
    },
    dinner: {
      south: {
        lentils: 'Meal Maker Curry',
        mainVeg: 'Kerala Urulai Roast',
        stapleCarbs: 'Plain Rice',
      },
      north: {
        lentils: 'Dal Makhni',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Vegetable Khichdi',
      },
      breads: 'Roti and Ajwain Roti',
      accompaniment: 'Green Salad',
      dessert: 'Gajar Ka Halwa / Ice Cream',
    },
  },
  {
    id: 'saturday-2',
    index: 13,
    label: 'Saturday 2',
    shortLabel: 'Sat 2',
    weekdayIndex: 6,
    weekNumber: 2,
    breakfast: {
      item1North: 'Stuffed Gobhi / Onion Prantha',
      item1Accompaniment: 'Packed Curd',
      item2: 'Indori Poha',
      item2Accompaniment: 'Tomato Ketchup',
      item3South: 'Medu Vada with Sambhar',
      item3Accompaniment: 'Peanut Chutney',
      healthyOption: 'Mix Dal Sprouts',
      bread: 'Brown Bread',
      jam: 'Jam',
      butter: 'One Sachet',
      hotBeverages: ['Masala Tea', 'Coffee'],
      fruits: null,
    },
    lunch: {
      south: {
        lentils: 'Cabbage Pappu',
        mainVeg: 'Aloo Gadda Vepudu',
        stapleCarbs: 'Andhara Veg Biryani',
      },
      north: {
        lentils: 'Rajma',
        mainVeg: 'Kadai Paneer',
        stapleCarbs: 'Plain Rice',
      },
      curdOrRaita: 'Dahi Bhalla',
      breads: 'Roti',
      accompaniment: 'Green Salad and Imly Chutney',
    },
    snacks: {
      snack: 'Hakka Noodles',
      accompaniment: null,
      beverage1: 'Tea',
      beverage2: 'Tang',
    },
    dinner: {
      south: {
        lentils: 'Pepper Rasam',
        mainVeg: 'Seasonal Vegetable*',
        stapleCarbs: 'Bisi Belle Bath',
      },
      north: {
        lentils: 'Panchratani Dal',
        mainVeg: 'Mix Veg',
        stapleCarbs: 'Plain Rice',
      },
      breads: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Fruit Custard',
    },
  },
];

export const MESS_NOTES = [
  'This Menu is approved through Mess Student Representative Committee.',
  'The mess menu is flexible and subject to change periodically based on feedback from the Mess Student Representative Committee.',
  'In case of non availability of a particular item, alternate item will be cooked after informing DVCM and Warden.',
  'Drinks will be served with snacks from April to September; from October to March, coffee will be served instead.',
];

export interface MessServiceInfo {
  title: string;
  description: string;
  tag?: string;
}

export const MESS_SERVICES_2026_2027: MessServiceInfo[] = [
  {
    title: 'Soft Food Facility',
    description: 'Light, easy-to-digest meals for recovery and comfort.',
    tag: 'UMS Opt-in',
  },
  {
    title: 'Packed Breakfast Option',
    description: 'Quick grab-and-go breakfasts for early classes and busy schedules.',
    tag: 'UMS Opt-in',
  },
  {
    title: 'Lunch Box Delivery',
    description: 'Get your lunch delivered near academic blocks during packed schedules.',
    tag: 'UMS Opt-in',
  },
  {
    title: 'Fasting & Satvik Meals',
    description: 'Specially prepared meals provided during fasting periods.',
  },
  {
    title: 'Warm Water Facility',
    description: 'Warm drinking water is available at the mess during winters, for student comfort and health.',
    tag: 'Winters Only',
  },
];

export const UMS_SERVICE_PATH = [
  'UMS',
  'Administrative',
  'Residential Services',
  'Special Food Services',
  'Select option(s)',
];
