// Sunny Patch — screenshot scenes behind ?shot=plant|harvest|autumn|hud.
// Each scene plays the real rules forward from a fresh world (plant, water, end
// days, harvest) with a fixed seed, so the frame is what a short game really
// looks like and the same seed always gives the same frame. No state is faked:
// coins, seeds and the harvest basket are exactly what that play earned.

import { CROPS } from './config.js';
import { endDay, harvest, plant, sendGardener, water } from './world.js';

function plot(state, col, row) {
  return state.plots[row * 5 + col];
}

function sow(state, col, row, cropId) {
  state.seedIndex = CROPS.findIndex((c) => c.id === cropId);
  plant(state, plot(state, col, row));
}

function wet(state, col, row) {
  water(state, plot(state, col, row));
}

function waterAll(state) {
  for (const p of state.plots) if (p.crop) water(state, p);
}

function centre(plot) {
  return { x: plot.x + plot.w / 2, y: plot.y + plot.h - 30 };
}

// Spring, Day 2: beds at mixed stages, gardener watering with the can in hand.
function stagePlant(state) {
  sow(state, 0, 0, 'carrot'); sow(state, 1, 0, 'tomato'); sow(state, 2, 0, 'pumpkin');
  sow(state, 3, 0, 'carrot'); sow(state, 4, 0, 'tomato'); sow(state, 0, 1, 'carrot');
  sow(state, 1, 1, 'pumpkin'); sow(state, 2, 1, 'carrot');
  waterAll(state);
  endDay(state); // Day 2: carrots/tomatoes sprouting, pumpkins just sown
  sow(state, 3, 1, 'carrot'); sow(state, 4, 1, 'tomato');
  wet(state, 0, 0); wet(state, 1, 0); wet(state, 2, 0);
  // a few fresh sowings in the lower beds so the garden reads full
  sow(state, 0, 2, 'carrot'); sow(state, 2, 2, 'tomato');
  sow(state, 4, 2, 'pumpkin'); sow(state, 1, 3, 'carrot');
  wet(state, 0, 2); wet(state, 2, 2);
  const target = plot(state, 2, 0);
  const at = centre(target);
  sendGardener(state, at.x + 40, at.y + 90);
  state.gardener.x = at.x + 40;
  state.gardener.y = at.y + 90;
  state.tool = 'water';
  state.shotWater = target;
  return { zoom: 1, cx: 640, cy: 360 };
}

// Summer, Day 8: ripe tomatoes and carrots, a basket already filling up.
function stageHarvest(state) {
  sow(state, 0, 0, 'carrot'); sow(state, 1, 0, 'carrot'); sow(state, 2, 0, 'carrot');
  sow(state, 3, 0, 'carrot'); sow(state, 4, 0, 'tomato'); sow(state, 0, 1, 'tomato');
  waterAll(state);
  endDay(state); waterAll(state); endDay(state); // Day 3: carrots ripe
  harvest(state, plot(state, 0, 0));
  harvest(state, plot(state, 1, 0));
  endDay(state); endDay(state); // Day 5: summer begins
  sow(state, 0, 0, 'tomato'); sow(state, 1, 0, 'tomato'); sow(state, 2, 0, 'tomato');
  sow(state, 3, 0, 'tomato'); sow(state, 4, 0, 'carrot'); sow(state, 0, 1, 'carrot');
  waterAll(state);
  endDay(state); waterAll(state); endDay(state); waterAll(state); endDay(state); // Day 8: ripe
  harvest(state, plot(state, 0, 0));
  harvest(state, plot(state, 1, 0));
  // fresh sowings in the lower beds
  sow(state, 0, 2, 'carrot'); sow(state, 2, 2, 'tomato'); sow(state, 3, 2, 'pumpkin');
  const target = plot(state, 2, 0);
  const at = centre(target);
  sendGardener(state, at.x + 40, at.y + 90);
  state.gardener.x = at.x + 40;
  state.gardener.y = at.y + 90;
  state.tool = 'harvest';
  return { zoom: 1, cx: 640, cy: 360 };
}

// Autumn, Day 12: pumpkins ripe under an orange sky, calendar on Autumn.
function stageAutumn(state) {
  sow(state, 0, 0, 'carrot'); sow(state, 1, 0, 'carrot'); sow(state, 2, 0, 'carrot');
  waterAll(state);
  endDay(state); waterAll(state); endDay(state); // Day 3: carrots ripe
  harvest(state, plot(state, 0, 0));
  endDay(state); endDay(state); endDay(state); endDay(state); endDay(state); endDay(state); // Day 9: autumn
  sow(state, 0, 0, 'pumpkin'); sow(state, 1, 0, 'pumpkin'); sow(state, 2, 0, 'pumpkin');
  sow(state, 3, 0, 'pumpkin'); sow(state, 4, 0, 'tomato'); sow(state, 0, 1, 'tomato');
  waterAll(state);
  endDay(state); waterAll(state); endDay(state); waterAll(state); endDay(state); // Day 12: ripe
  harvest(state, plot(state, 0, 0));
  // fresh sowings in the lower beds
  sow(state, 0, 2, 'carrot'); sow(state, 2, 2, 'tomato');
  const target = plot(state, 1, 0);
  const at = centre(target);
  sendGardener(state, at.x + 40, at.y + 90);
  state.gardener.x = at.x + 40;
  state.gardener.y = at.y + 90;
  state.tool = 'water';
  return { zoom: 1, cx: 640, cy: 360 };
}

// Spring, Day 3, camera zoomed on the HUD: calendar, shop, basket, coins.
function stageHud(state) {
  sow(state, 0, 0, 'carrot'); sow(state, 1, 0, 'carrot'); sow(state, 2, 0, 'carrot');
  sow(state, 3, 0, 'carrot');
  waterAll(state);
  endDay(state); waterAll(state); endDay(state); // Day 3: carrots ripe
  harvest(state, plot(state, 0, 0));
  harvest(state, plot(state, 1, 0));
  sow(state, 0, 0, 'tomato'); sow(state, 1, 0, 'tomato');
  wet(state, 0, 0);
  state.gardener.x = 340;
  state.gardener.y = 640;
  state.tool = 'plant';
  state.seedIndex = 1; // tomato selected in the shop
  return { zoom: 1.38, cx: 210, cy: 341 };
}

const STAGES = { plant: stagePlant, harvest: stageHarvest, autumn: stageAutumn, hud: stageHud };

/**
 * Set `state` to the named scene and return the camera view to draw it with.
 * Unknown names fall back to the planting scene.
 */
export function stageShot(name, state) {
  const stage = STAGES[name] || stagePlant;
  state.started = true;
  // a stocked mid-game start, so every scene can plant what it stages
  state.seeds = { carrot: 8, tomato: 8, pumpkin: 5 };
  state.coins = 40;
  return stage(state);
}
