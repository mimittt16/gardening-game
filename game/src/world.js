// Sunny Patch — the rules: plant, water, end the day (growth), harvest, buy seeds.
// Every action returns a short message for the toast line, or '' when nothing happened.

import { CROPS, DAYS_PER_SEASON } from './config.js';
import { cropOf, inSeason, stageOf } from './state.js';

export function selectedCrop(state) {
  return CROPS[state.seedIndex];
}

export function canPlant(state, plot) {
  return !plot.crop && state.seeds[selectedCrop(state).id] > 0;
}

export function plant(state, plot) {
  if (plot.crop) return 'Already planted here';
  const crop = selectedCrop(state);
  if (state.seeds[crop.id] <= 0) return `No ${crop.name} seeds — buy more in the shop`;
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.progress = 0;
  plot.watered = false;
  return `Planted ${crop.name}`;
}

export function water(state, plot) {
  if (!plot.crop) return 'Nothing to water — plant a seed first';
  if (stageOf(plot) >= 3) return 'Already grown — harvest it instead';
  if (plot.watered) return 'Already watered today';
  plot.watered = true;
  return 'Watered';
}

export function harvest(state, plot) {
  if (!plot.crop) return 'Nothing to harvest here';
  if (stageOf(plot) < 3) return 'Not ripe yet — water it and wait a day';
  const crop = cropOf(plot);
  state.coins += crop.sell;
  state.harvested[crop.id] += 1;
  state.harvestedTotal += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.watered = false;
  if (state.harvestedTotal >= state.goal) state.won = true;
  return `Harvested ${crop.name}  +${crop.sell}`;
}

export function buySeed(state, cropId) {
  const crop = CROPS.find((c) => c.id === cropId);
  if (state.coins < crop.seed) return `Need ${crop.seed} coins for ${crop.name} seeds`;
  state.coins -= crop.seed;
  state.seeds[crop.id] += 1;
  return `Bought 1 ${crop.name} seed`;
}

// One day passes: watered plants grow (full speed in season, half out of it),
// the soil dries, the season turns every DAYS_PER_SEASON days.
export function endDay(state) {
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = cropOf(plot);
    if (plot.watered) plot.progress += inSeason(crop, state.season) ? 1 : 0.5;
    plot.watered = false;
  }
  state.day += 1;
  state.seasonDay += 1;
  if (state.seasonDay > DAYS_PER_SEASON) {
    state.seasonDay = 1;
    state.season = (state.season + 1) % 4;
  }
  return state.seasonDay === 1 ? `Day ${state.day} — a new season: ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]}` : `Day ${state.day}`;
}

// Move the gardener toward a target; returns true while still walking.
// A zero-distance target snaps straight there (never divide by zero).
export function walkGardener(state, dt) {
  const g = state.gardener;
  if (g.tx === null) { g.walking = false; return false; }
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.5) {
    g.x = g.tx; g.y = g.ty; g.tx = null; g.ty = null; g.walking = false;
    return false;
  }
  const speed = 300 * dt;
  if (dist <= speed) {
    g.x = g.tx; g.y = g.ty; g.tx = null; g.ty = null; g.walking = false;
    return false;
  }
  g.x += (dx / dist) * speed;
  g.y += (dy / dist) * speed;
  g.facing = dx < -4 ? -1 : dx > 4 ? 1 : g.facing;
  g.walking = true;
  return true;
}

export function sendGardener(state, x, y) {
  state.gardener.tx = x;
  state.gardener.ty = y;
}
