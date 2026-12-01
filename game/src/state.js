// Sunny Patch — game state: a fresh garden, plots, gardener, coins, inventory.
// A plot is one bed: empty, or holding one crop with a growth progress and a
// watered flag. Watered plots grow when the day ends; dry ones wait.

import { CROPS, DAYS_PER_SEASON, GARDEN, GOAL_HARVESTS, mulberry32 } from './config.js';

export function plotAt(col, row, random) {
  return {
    col, row,
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW, h: GARDEN.plotH,
    crop: null,        // crop id or null
    progress: 0,       // watered-day units of growth
    watered: false,
    // fixed per-plot variation so the same garden always looks the same
    lean: (random() - 0.5) * 0.24,
    tuft: 2 + Math.floor(random() * 3),
  };
}

export function newGame(seed) {
  const random = mulberry32(seed);
  const plots = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) plots.push(plotAt(col, row, random));
  }
  return {
    seed,
    random,
    day: 1,
    season: 0,         // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
    seasonDay: 1,
    coins: 25,
    seeds: { carrot: 4, tomato: 2, pumpkin: 1 },
    harvested: { carrot: 0, tomato: 0, pumpkin: 0 },
    harvestedTotal: 0,
    goal: GOAL_HARVESTS,
    plots,
    tool: 'plant',
    seedIndex: 0,      // which crop the Plant tool sows
    gardener: { x: GARDEN.x + 92, y: GARDEN.y + GARDEN.rows * (GARDEN.plotH + GARDEN.gapY) - 40, tx: null, ty: null, facing: 1, walking: false },
    fx: [],            // particles: droplets, sparkles, floating "+4"
    toast: '',
    toastUntil: 0,
    won: false,
    started: false,    // title overlay until the first click / keypress
    shotWater: null,   // plot under a continuous watering stream (screenshot scenes)
    time: 0,
  };
}

export function cropOf(plot) {
  return plot.crop ? CROPS.find((c) => c.id === plot.crop) : null;
}

export function inSeason(crop, season) {
  return crop.seasons.includes(season);
}

// Growth stage 0..3: 0 just sown, 1 sprout, 2 growing, 3 mature (harvestable).
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropOf(plot);
  const frac = plot.progress / crop.growDays;
  if (frac >= 1) return 3;
  if (frac >= 2 / 3) return 2;
  if (frac >= 1 / 3) return 1;
  return 0;
}

export function seasonName(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][state.season];
}

export function dayLabel(state) {
  return `Day ${state.day} · ${seasonName(state)}`;
}

export { DAYS_PER_SEASON };
