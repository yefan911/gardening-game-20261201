// Sprout & Seasons — configuration: crops, seasons, layout, economy.
// Everything the world, renderer and screenshot stager share lives here.

export const VIEW = { w: 1280, h: 720 };
export const STEP = 1 / 30;

// Four crops. growSeconds is the time from seed to mature at multiplier 1.
// waterNeed is roughly how many full waterings a crop needs over its life.
export const CROPS = {
  carrot: {
    key: 'carrot', name: 'Carrot', plural: 'Carrots', seedKey: '1',
    growSeconds: 16, waterNeed: 1, seedCost: 1, sellPrice: 3,
    season: 'Spring', leaf: '#3f9e4d', fruit: '#e8712a',
  },
  sunflower: {
    key: 'sunflower', name: 'Sunflower', plural: 'Sunflowers', seedKey: '2',
    growSeconds: 20, waterNeed: 1, seedCost: 2, sellPrice: 4,
    season: 'Summer', leaf: '#4c9a3f', fruit: '#f2c230',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', plural: 'Tomatoes', seedKey: '3',
    growSeconds: 26, waterNeed: 2, seedCost: 2, sellPrice: 5,
    season: 'Summer', leaf: '#2f7d32', fruit: '#d9392b',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', plural: 'Pumpkins', seedKey: '4',
    growSeconds: 36, waterNeed: 3, seedCost: 3, sellPrice: 8,
    season: 'Autumn', leaf: '#2e7d32', fruit: '#e8862e',
  },
};
export const CROP_KEYS = ['carrot', 'sunflower', 'tomato', 'pumpkin'];

// A year is four seasons of 45 seconds; each season has 9 days of 5 seconds.
export const SEASON_SECONDS = 45;
export const DAYS_PER_SEASON = 9;
export const DAY_SECONDS = SEASON_SECONDS / DAYS_PER_SEASON;
export const SEASONS = [
  { name: 'Spring', sky: '#bfe3b0', tint: '#7fb069', mult: 1.0 },
  { name: 'Summer', sky: '#ffe9a8', tint: '#e0a458', mult: 1.25 },
  { name: 'Autumn', sky: '#f6c89f', tint: '#c97b4a', mult: 1.0 },
  { name: 'Winter', sky: '#dfe9f2', tint: '#7d9bb5', mult: 0.5 },
];
export const GOAL_COINS = 200;
export const START_COINS = 10;
export const START_SEEDS = 3;
export const OVERRIPE_SECONDS = 12;

// Garden layout: 4 beds in a 2x2 arrangement, each bed 3 plots wide, 2 tall.
export const PLOT = 104;
export const PLOT_GAP = 12;
export const BED_GAP_X = 36;
export const BED_GAP_Y = 28;
export const GARDEN_X = 28;
export const GARDEN_Y = 116;
export const BED_W = 3 * PLOT + 2 * PLOT_GAP;
export const BED_H = 2 * PLOT + PLOT_GAP;
export const PLOTS_PER_BED = 6;
export const BED_COUNT = 4;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

// Sidebar and bars.
export const SIDE_X = 812;
export const SIDE_W = 1280 - SIDE_X - 20;
export const TOP_H = 88;
export const HINT_Y = 668;
