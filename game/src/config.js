// Sunny Patch — shared constants: canvas, layout, crops, seasons, prices.
// No network, no assets: every colour and shape below is drawn in code.

export const VIEW = { width: 1280, height: 720 };

// Sidebar (HUD) on the left, garden beds on the right.
export const HUD = { x: 0, y: 0, width: 264, height: 720 };
export const GARDEN = { x: 288, y: 24, cols: 5, rows: 4, plotW: 184, plotH: 158, gapX: 12, gapY: 12 };

// One season lasts this many days; the calendar shows all four.
export const DAYS_PER_SEASON = 4;
export const GOAL_HARVESTS = 12;

export const SEASONS = [
  { name: 'Spring', short: 'SPR', grass: '#79c94f', grassDark: '#5da83c', soil: '#a9743f', soilWet: '#7d5230', sky: '#bfe8a8', accent: '#ff8fb3' },
  { name: 'Summer', short: 'SUM', grass: '#58b368', grassDark: '#3f9a4e', soil: '#9c6b34', soilWet: '#714a24', sky: '#ffe9a8', accent: '#ffd23e' },
  { name: 'Autumn', short: 'AUT', grass: '#c98f3d', grassDark: '#a96f2a', soil: '#8a5a2c', soilWet: '#63401e', sky: '#f7c98a', accent: '#ff7a2f' },
  { name: 'Winter', short: 'WIN', grass: '#cfe0e4', grassDark: '#aec6cc', soil: '#7d6a55', soilWet: '#5d4e3e', sky: '#dfeef5', accent: '#7fc4e8' },
];

// crop: growDays = watered days to mature; seasons = season indexes it likes
// (out of season it still grows, at half speed); seed = shop price, sell = coins on harvest.
export const CROPS = [
  { id: 'carrot', name: 'Carrot', seed: 2, sell: 4, growDays: 2, seasons: [0, 1, 2], leaf: '#3f9a3a', fruit: '#ff7a2f', seedColor: '#e07840' },
  { id: 'tomato', name: 'Tomato', seed: 3, sell: 7, growDays: 3, seasons: [1, 2], leaf: '#2f7d32', fruit: '#e83a3a', seedColor: '#d84a4a' },
  { id: 'pumpkin', name: 'Pumpkin', seed: 5, sell: 12, growDays: 3, seasons: [2, 3], leaf: '#2e7d32', fruit: '#ff8c1a', seedColor: '#f0a13c' },
];

export const TOOLS = ['plant', 'water', 'harvest'];
export const TOOL_LABEL = { plant: 'Plant', water: 'Water', harvest: 'Harvest' };

// Deterministic random: the same seed always gives the same garden.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
