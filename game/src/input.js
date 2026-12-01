// Sunny Patch — input: pointer + keyboard, translated into canvas coordinates.
// The canvas is 1280x720 internally and CSS-scaled; the view transform (zoom for
// the HUD close-up shot) is inverted here so clicks still land on the right plot.

import { VIEW } from './config.js';
import { hitAreas } from './render.js';

export function toWorld(canvas, clientX, clientY, view) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((clientX - rect.left) / rect.width) * VIEW.width;
  const sy = ((clientY - rect.top) / rect.height) * VIEW.height;
  return {
    x: (sx - VIEW.width / 2) / view.zoom + view.cx,
    y: (sy - VIEW.height / 2) / view.zoom + view.cy,
  };
}

export function plotAtPoint(state, x, y) {
  for (const plot of state.plots) {
    if (x >= plot.x && x <= plot.x + plot.w && y >= plot.y && y <= plot.y + plot.h) return plot;
  }
  return null;
}

export function areaAtPoint(state, x, y) {
  for (const area of hitAreas(state)) {
    if (x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h) return area.id;
  }
  return null;
}
