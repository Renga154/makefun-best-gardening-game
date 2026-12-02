// Mossbank Terraces: every tunable number and the crop almanac in one place.

export const VIEW = { width: 1280, height: 720 };

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 12;

export const STAMINA_MAX = 24;
export const CAN_MAX = 10;
export const CISTERN_MAX = 80;
export const RAIN_TO_CISTERN = 30;
/** The moss spring above the terraces trickles this much into the cistern every night. */
export const SPRING_TRICKLE = 8;
/** Moisture one pour of the can adds to each tile of a column. */
export const POUR_MOISTURE = 2;
export const MOISTURE_MAX = 3;
export const FERTILITY_MAX = 5;
export const COMPOST_GAIN = 2;
export const COMPOST_PRICE = 6;
export const START_COINS = 120;

/** Beds: 2 x 2 raised beds of 5 x 3 tiles, upper and lower terrace. */
export const TILE = 72;
export const BED_COLS = 5;
export const BED_ROWS = 3;
export const BEDS = [
  { id: 1, x: 76, y: 110 },
  { id: 2, x: 492, y: 110 },
  { id: 3, x: 76, y: 410 },
  { id: 4, x: 492, y: 410 },
];

export const TOOLS = [
  { id: 'can', key: '1', label: 'Can' },
  { id: 'seed', key: '2', label: 'Seeds' },
  { id: 'sickle', key: '3', label: 'Sickle' },
  { id: 'compost', key: '4', label: 'Compost' },
  { id: 'trowel', key: '5', label: 'Trowel' },
];

/**
 * The almanac. days: nights of growth to ripen; regrow: nights back to ripe after a harvest (0 = one-shot);
 * thirst: moisture drunk per night; seasons: indexes into SEASONS where it grows at full speed;
 * feed: fertility a harvest costs (negative gives it back); yield: produce per tile.
 */
export const CROPS = {
  radish: { name: 'Radish', days: 3, regrow: 0, thirst: 1, seasons: [0, 2], seed: 4, sell: 11, feed: 1, yield: 1, color: '#d8466a' },
  pea: { name: 'Pea', days: 5, regrow: 2, thirst: 1, seasons: [0], seed: 8, sell: 6, feed: -1, yield: 2, color: '#7cc455' },
  tomato: { name: 'Tomato', days: 7, regrow: 3, thirst: 2, seasons: [1], seed: 14, sell: 13, feed: 1, yield: 3, color: '#e24a2f' },
  sunflower: { name: 'Sunflower', days: 8, regrow: 0, thirst: 1, seasons: [1], seed: 8, sell: 38, feed: 1, yield: 1, color: '#f2c230' },
  pumpkin: { name: 'Pumpkin', days: 11, regrow: 0, thirst: 2, seasons: [1, 2], seed: 20, sell: 95, feed: 2, yield: 1, color: '#e8862a' },
  leek: { name: 'Leek', days: 6, regrow: 0, thirst: 1, seasons: [2, 3], seed: 6, sell: 21, feed: 1, yield: 1, color: '#9fd0a0' },
  kale: { name: 'Kale', days: 5, regrow: 2, thirst: 1, seasons: [3, 0], seed: 7, sell: 8, feed: 1, yield: 2, color: '#3f8f6a' },
};
export const CROP_IDS = Object.keys(CROPS);

/** Weather odds per season, and what each kind does. */
export const WEATHER_ODDS = [
  { sun: 0.35, cloud: 0.3, rain: 0.35 },
  { sun: 0.4, heat: 0.25, cloud: 0.2, rain: 0.15 },
  { sun: 0.25, cloud: 0.35, rain: 0.4 },
  { sun: 0.15, cloud: 0.35, frost: 0.35, rain: 0.15 },
];
export const WEATHER = {
  sun: { label: 'Sun', note: 'Clear sky' },
  cloud: { label: 'Cloud', note: 'Plants drink less tonight' },
  rain: { label: 'Rain', note: '+2 moisture, cistern +25' },
  heat: { label: 'Heat', note: '+1 evaporation tonight' },
  frost: { label: 'Frost', note: 'Kills all but leek and kale' },
};

export const PALETTE = {
  sky: '#2c3b3a',
  hill: '#3b4a3c',
  moss: '#5d7d43',
  mossLight: '#86a65a',
  stone: '#6c6a64',
  stoneDark: '#4a4842',
  wood: '#7a5233',
  woodDark: '#4f3420',
  soilDry: '#a07a52',
  soilDamp: '#6e4a2c',
  soilWet: '#3f2817',
  panel: '#1e2624',
  panelEdge: '#3d4d47',
  ink: '#f3ecd8',
  inkDim: '#b9b29c',
  water: '#6cc3e8',
  gold: '#f2c94c',
};
