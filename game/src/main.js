// Sunny Patch — bootstrap: build the world, run the loop, wire input.
// ?shot=plant|harvest|autumn|hud&seed=N stages a deterministic screenshot scene;
// without it the game opens on the title screen.

import { CROPS, VIEW } from './config.js';
import { areaAtPoint, plotAtPoint, toWorld } from './input.js';
import { draw, floatText, burstDrops, burstSparks, toast, updateFx } from './render.js';
import { stageShot } from './shots.js';
import { cropOf, newGame } from './state.js';
import { buySeed, endDay, harvest, plant, sendGardener, water, walkGardener, selectedCrop } from './world.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
const state = newGame(seed);
let view = { zoom: 1, cx: VIEW.width / 2, cy: VIEW.height / 2 };
let hover = null;

if (shot) view = stageShot(shot, state);

function say(message) {
  toast(state, message);
  if (status) status.textContent = message;
}

function doTool(plot) {
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h - 30;
  sendGardener(state, cx + 40, cy + 90);
  if (state.tool === 'plant') {
    const before = state.seeds[selectedCrop(state).id];
    const message = plant(state, plot);
    if (state.seeds[selectedCrop(state).id] < before) {
      sfx.plant();
      burstSparks(state, cx, plot.y + 40);
    }
    say(message);
  } else if (state.tool === 'water') {
    const message = water(state, plot);
    if (message === 'Watered') {
      sfx.water();
      burstDrops(state, cx + 30, plot.y + 20);
    }
    say(message);
  } else {
    const cropBefore = cropOf(plot);
    const before = state.harvestedTotal;
    const message = harvest(state, plot);
    if (state.harvestedTotal > before) {
      sfx.harvest();
      sfx.coin();
      burstSparks(state, cx, plot.y + 40);
      floatText(state, cx, plot.y + 20, `+${cropBefore.sell}`);
      if (state.won) say('Harvest Festival! You did it!');
      else say(message);
    } else say(message);
  }
}

canvas.addEventListener('pointermove', (event) => {
  const p = toWorld(canvas, event.clientX, event.clientY, view);
  hover = plotAtPoint(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toWorld(canvas, event.clientX, event.clientY, view);
  if (!state.started) {
    state.started = true;
    say('Plant a seed, water it every day, harvest when it sparkles');
    return;
  }
  if (state.won) return;
  const area = areaAtPoint(state, p.x, p.y);
  if (area) {
    if (area.startsWith('buy-')) {
      const cropId = area.slice(4);
      const message = buySeed(state, cropId);
      if (message.startsWith('Bought')) sfx.coin();
      say(message);
      return;
    }
    if (area.startsWith('seed-')) {
      const cropId = area.slice(5);
      state.seedIndex = CROPS.findIndex((c) => c.id === cropId);
      state.tool = 'plant';
      say(`Sowing ${CROPS[state.seedIndex].name} seeds`);
      return;
    }
    if (area.startsWith('tool-')) {
      state.tool = area.slice(5);
      say(`${state.tool === 'plant' ? 'Plant' : state.tool === 'water' ? 'Water' : 'Harvest'} tool`);
      return;
    }
    if (area === 'endday') {
      say(endDay(state));
      sfx.day();
      return;
    }
  }
  const plot = plotAtPoint(state, p.x, p.y);
  if (plot) doTool(plot);
});

window.addEventListener('keydown', (event) => {
  if (event.key === '1') { state.tool = 'plant'; say('Plant tool'); }
  else if (event.key === '2') { state.tool = 'water'; say('Water tool'); }
  else if (event.key === '3') { state.tool = 'harvest'; say('Harvest tool'); }
  else if (event.key === 'q' || event.key === 'Q') {
    state.seedIndex = (state.seedIndex + 1) % CROPS.length;
    state.tool = 'plant';
    say(`Sowing ${CROPS[state.seedIndex].name} seeds`);
  } else if (event.key === ' ') {
    event.preventDefault();
    if (state.started && !state.won) { say(endDay(state)); sfx.day(); }
  } else if (event.key === 'r' || event.key === 'R') {
    if (state.won) {
      const fresh = newGame(seed);
      Object.assign(state, fresh);
      state.started = true;
      say('A fresh garden — plant away');
    }
  }
  if (!state.started) state.started = true;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  state.time += dt;
  walkGardener(state, dt);
  updateFx(state, dt);
  ctx.save();
  // base fill so a zoomed view never shows the page background at the edges
  ctx.fillStyle = '#f7f3e3';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.cx, -view.cy);
  draw(ctx, state, hover);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
