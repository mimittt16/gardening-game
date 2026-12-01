// Sunny Patch — all drawing: garden, plants, gardener, HUD, overlays, particles.
// Everything is drawn in code (canvas shapes only); there are no images to load.

import { CROPS, GARDEN, HUD, SEASONS, TOOL_LABEL, VIEW, clamp } from './config.js';
import { cropOf, dayLabel, seasonName, stageOf } from './state.js';

// ---- shared hit areas (input.js clicks through these) ----

export function hitAreas(state) {
  const areas = [];
  const shopY = 314;
  CROPS.forEach((crop, i) => {
    const y = shopY + i * 50;
    areas.push({ id: `seed-${crop.id}`, x: 16, y, w: 232, h: 44 });
    areas.push({ id: `buy-${crop.id}`, x: 196, y: y + 7, w: 36, h: 30 });
  });
  const toolY = 554;
  ['plant', 'water', 'harvest'].forEach((tool, i) => {
    areas.push({ id: `tool-${tool}`, x: 16 + i * 78, y: toolY, w: 72, h: 40 });
  });
  areas.push({ id: 'endday', x: 16, y: 610, w: 232, h: 46 });
  return areas;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- plants ----

function drawPlant(ctx, plot, season, time) {
  const cx = plot.x + plot.w / 2;
  const base = plot.y + plot.h - 26;
  const crop = cropOf(plot);
  const stage = stageOf(plot);
  const sway = Math.sin(time * 1.6 + plot.col * 1.3 + plot.row) * 0.06 + plot.lean;
  if (!crop || stage < 0) {
    // empty bed: a few grass tufts
    ctx.strokeStyle = season.grassDark;
    ctx.lineWidth = 2;
    for (let i = 0; i < plot.tuft; i += 1) {
      const gx = plot.x + 24 + i * 44 + (plot.row % 2) * 12;
      ctx.beginPath();
      ctx.moveTo(gx, base + 6);
      ctx.lineTo(gx - 3, base - 6);
      ctx.moveTo(gx + 4, base + 6);
      ctx.lineTo(gx + 7, base - 5);
      ctx.stroke();
    }
    return;
  }
  ctx.save();
  ctx.translate(cx, base);
  ctx.rotate(sway);
  if (stage === 0) {
    // just sown: a little mound and two first leaves
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    leaf(ctx, -4, -4, 12, -0.6, crop.leaf);
    leaf(ctx, 5, -4, 12, 0.6, crop.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -14, 0, -26); ctx.stroke();
    leaf(ctx, -3, -12, 18, -0.9, crop.leaf);
    leaf(ctx, 4, -16, 18, 0.9, crop.leaf);
    leaf(ctx, 0, -24, 14, 0, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -20, 0, -38); ctx.stroke();
    leaf(ctx, -8, -14, 26, -1.0, crop.leaf);
    leaf(ctx, 9, -18, 26, 1.0, crop.leaf);
    leaf(ctx, -4, -30, 24, -0.4, crop.leaf);
    leaf(ctx, 6, -32, 24, 0.5, crop.leaf);
    if (crop.id === 'tomato') {
      ctx.fillStyle = '#ffd23e';
      circle(ctx, -12, -26, 4); circle(ctx, 12, -30, 4); circle(ctx, 0, -40, 4);
    }
    if (crop.id === 'pumpkin') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-16, -8, 16, 8, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -6, 16, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // mature: full plant + visible crop + sparkle
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -22, 0, -44); ctx.stroke();
    leaf(ctx, -10, -16, 30, -1.0, crop.leaf);
    leaf(ctx, 11, -20, 30, 1.0, crop.leaf);
    leaf(ctx, -5, -34, 28, -0.4, crop.leaf);
    leaf(ctx, 7, -36, 28, 0.5, crop.leaf);
    if (crop.id === 'carrot') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e86a1e';
      ctx.fillRect(-6, 2, 12, 3); ctx.fillRect(-4, 9, 8, 3);
    } else if (crop.id === 'tomato') {
      ctx.fillStyle = crop.fruit;
      circle(ctx, -14, -30, 9); circle(ctx, 13, -26, 9); circle(ctx, 0, -42, 9);
      ctx.fillStyle = '#ff8a8a';
      circle(ctx, -16, -32, 3); circle(ctx, 11, -28, 3);
    } else {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(-8, -10, 20, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, -6, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96f0e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -24); ctx.quadraticCurveTo(-8, -10, -8, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -18); ctx.quadraticCurveTo(12, -6, 12, 6); ctx.stroke();
    }
    // sparkle + ripe badge
    const tw = 0.6 + 0.4 * Math.sin(time * 4 + plot.col);
    ctx.fillStyle = `rgba(255, 210, 62, ${tw})`;
    drawStar(ctx, 26, -52, 7);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
    circle(ctx, 30, -58, 11);
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 30, -57);
  }
  ctx.restore();
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.45;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

// ---- gardener ----

function drawGardener(ctx, state, time) {
  const g = state.gardener;
  const bob = g.walking ? Math.sin(time * 14) * 2 : Math.sin(time * 2) * 1;
  const x = g.x;
  const y = g.y + bob;
  const watering = state.fx.some((p) => p.kind === 'water');
  ctx.save();
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-10, 8, 8, 16);
  ctx.fillRect(3, 8, 8, 16);
  // body: green apron over a shirt
  ctx.fillStyle = '#e8b64c';
  rr(ctx, -15, -12, 30, 24, 8); ctx.fill();
  ctx.fillStyle = '#4a7c3a';
  rr(ctx, -13, -6, 26, 18, 6); ctx.fill();
  // arm + watering can in the right hand
  const armAngle = watering ? -0.9 : -0.25;
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10 * g.facing, -6); ctx.lineTo(20 * g.facing, -2 + armAngle * 8); ctx.stroke();
  ctx.save();
  ctx.translate(22 * g.facing, watering ? -14 : -2);
  ctx.scale(g.facing, 1);
  if (watering) ctx.rotate(-0.5);
  ctx.fillStyle = '#8fa8b8';
  rr(ctx, -2, -8, 22, 16, 4); ctx.fill();
  ctx.fillStyle = '#6f8a9c';
  ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(32, -10); ctx.lineTo(32, -4); ctx.lineTo(20, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d7a8c';
  circle(ctx, 33, -7, 4);
  ctx.strokeStyle = '#6f8a9c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(8, -8, 8, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // head + straw hat
  ctx.fillStyle = '#f2c79b';
  circle(ctx, 0, -22, 12);
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -28, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -29, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c98f3d';
  ctx.fillRect(-10, -31, 20, 3);
  // face
  ctx.fillStyle = '#2b2b2b';
  circle(ctx, -4 * g.facing, -23, 1.6);
  circle(ctx, 4 * g.facing, -23, 1.6);
  ctx.strokeStyle = '#b06a3b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -19, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

// ---- HUD ----

function drawSeasonIcon(ctx, x, y, season, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = active ? '#2e5a2e' : '#7a8a7a';
  ctx.fillStyle = active ? '#2e5a2e' : '#7a8a7a';
  ctx.lineWidth = 2;
  if (season === 0) {
    leaf(ctx, -3, 2, 12, -0.7, active ? '#3f9a3a' : '#8aa88a');
    leaf(ctx, 4, 2, 12, 0.7, active ? '#3f9a3a' : '#8aa88a');
  } else if (season === 1) {
    circle(ctx, 0, 0, 6);
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
  } else if (season === 2) {
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 9, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(3, 13); ctx.stroke();
  } else {
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -9, Math.sin(a) * -9);
      ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  const season = SEASONS[state.season];
  ctx.save();
  // panel
  ctx.fillStyle = '#f7f3e3';
  ctx.fillRect(HUD.x, HUD.y, HUD.width, HUD.height);
  ctx.fillStyle = season.accent;
  ctx.fillRect(HUD.x, HUD.y, HUD.width, 6);
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Sunny Patch', 16, 44);
  ctx.fillStyle = '#6a7a5a';
  ctx.font = '15px sans-serif';
  ctx.fillText('a little garden game', 16, 66);

  // season calendar
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SEASON CALENDAR', 16, 94);
  for (let i = 0; i < 4; i += 1) {
    const x = 16 + i * 58;
    const active = i === state.season;
    ctx.fillStyle = active ? season.accent : '#e8e2cc';
    rr(ctx, x, 102, 52, 48, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#2e4a2f'; ctx.lineWidth = 2.5; rr(ctx, x, 102, 52, 48, 8); ctx.stroke(); }
    drawSeasonIcon(ctx, x + 26, 121, i, active);
    ctx.fillStyle = active ? '#2e4a2f' : '#7a8a7a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASONS[i].short, x + 26, 143);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(dayLabel(state), 16, 176);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i < state.seasonDay ? season.accent : '#ddd6bd';
    circle(ctx, 22 + i * 18, 190, 5);
  }
  ctx.fillStyle = '#6a7a5a';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Season day ${state.seasonDay} of 4`, 100, 195);

  // goal
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HARVEST FESTIVAL GOAL', 16, 216);
  const goalFrac = clamp(state.harvestedTotal / state.goal, 0, 1);
  ctx.fillStyle = '#e8e2cc';
  rr(ctx, 16, 224, 232, 16, 8); ctx.fill();
  ctx.fillStyle = season.accent;
  rr(ctx, 16, 224, 232 * goalFrac, 16, 8); ctx.fill();
  ctx.fillStyle = '#2e4a2f';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Harvested ${state.harvestedTotal} / ${state.goal} crops`, 16, 254);

  // coins
  ctx.fillStyle = '#ffd23e';
  circle(ctx, 28, 276, 11);
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 28, 281);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${state.coins} coins`, 46, 283);

  // seed shop
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SEED SHOP', 16, 306);
  CROPS.forEach((crop, i) => {
    const y = 314 + i * 50;
    const selected = state.tool === 'plant' && state.seedIndex === i;
    ctx.fillStyle = selected ? '#dcebc8' : '#fff';
    rr(ctx, 16, y, 232, 44, 8); ctx.fill();
    if (selected) { ctx.strokeStyle = '#4a7c3a'; ctx.lineWidth = 2; rr(ctx, 16, y, 232, 44, 8); ctx.stroke(); }
    ctx.fillStyle = crop.seedColor;
    circle(ctx, 36, y + 22, 9);
    ctx.fillStyle = '#2e4a2f';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(crop.name, 52, y + 19);
    ctx.fillStyle = '#6a7a5a';
    ctx.font = '13px sans-serif';
    ctx.fillText(`seeds ×${state.seeds[crop.id]} · ${crop.growDays}d · sells ${crop.sell}¢`, 52, y + 36);
    ctx.fillStyle = '#4a7c3a';
    rr(ctx, 196, y + 7, 36, 30, 6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.seed}¢`, 214, y + 27);
    ctx.textAlign = 'left';
  });

  // harvest inventory
  const invY = 480;
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HARVEST BASKET', 16, invY);
  CROPS.forEach((crop, i) => {
    const x = 16 + i * 78;
    ctx.fillStyle = '#fff';
    rr(ctx, x, invY + 8, 72, 34, 8); ctx.fill();
    ctx.fillStyle = crop.fruit;
    circle(ctx, x + 14, invY + 25, 7);
    ctx.fillStyle = '#2e4a2f';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`×${state.harvested[crop.id]}`, x + 26, invY + 30);
  });

  // tools
  const toolY = 554;
  ctx.fillStyle = '#2e4a2f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TOOL  (keys 1 / 2 / 3)', 16, toolY - 8);
  ['plant', 'water', 'harvest'].forEach((tool, i) => {
    const x = 16 + i * 78;
    const active = state.tool === tool;
    ctx.fillStyle = active ? '#4a7c3a' : '#e8e2cc';
    rr(ctx, x, toolY, 72, 40, 8); ctx.fill();
    ctx.fillStyle = active ? '#fff' : '#2e4a2f';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(TOOL_LABEL[tool], x + 36, toolY + 25);
  });
  ctx.textAlign = 'left';

  // end day
  ctx.fillStyle = '#2e7d32';
  rr(ctx, 16, 610, 232, 46, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day  →', 132, 639);
  ctx.textAlign = 'left';

  // help
  ctx.fillStyle = '#6a7a5a';
  ctx.font = '13px sans-serif';
  ctx.fillText('Click a bed to use the tool · 1/2/3 tools', 16, 676);
  ctx.fillText('Q cycles seeds · Space ends the day', 16, 694);
  ctx.restore();
}

// ---- main draw ----

export function draw(ctx, state, hover) {
  const season = SEASONS[state.season];
  const time = state.time;
  ctx.save();
  // garden background
  ctx.fillStyle = season.grass;
  ctx.fillRect(HUD.width, 0, VIEW.width - HUD.width, VIEW.height);
  ctx.fillStyle = season.grassDark;
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 13; col += 1) {
      if ((row + col) % 2 === 0) ctx.fillRect(HUD.width + col * 80, row * 80, 80, 80);
    }
  }
  // seasonal dressing: flowers in spring, leaves in autumn, snow in winter
  const rng = state.random;
  void rng;
  for (let i = 0; i < 14; i += 1) {
    const px = HUD.width + 30 + ((i * 173) % 980);
    const py = 30 + ((i * 251) % 660);
    if (state.season === 0) {
      ctx.fillStyle = ['#ff8fb3', '#fff', '#ffd23e'][i % 3];
      circle(ctx, px, py, 4);
    } else if (state.season === 2) {
      ctx.fillStyle = ['#e86a1e', '#d9a441', '#b8542e'][i % 3];
      ctx.save(); ctx.translate(px, py); ctx.rotate(i);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (state.season === 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      circle(ctx, px, py, 6);
    }
  }
  // sun
  ctx.fillStyle = season.sky;
  circle(ctx, 1210, 56, 30);
  ctx.fillStyle = '#fff8d0';
  circle(ctx, 1210, 56, 22);

  // plots
  for (const plot of state.plots) {
    const isHover = hover && hover.col === plot.col && hover.row === plot.row;
    ctx.fillStyle = plot.watered ? season.soilWet : season.soil;
    rr(ctx, plot.x, plot.y, plot.w, plot.h, 12); ctx.fill();
    ctx.fillStyle = plot.watered ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.10)';
    rr(ctx, plot.x + 6, plot.y + 6, plot.w - 12, 26, 8); ctx.fill();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f += 1) {
      const fy = plot.y + 30 + f * 34;
      ctx.beginPath(); ctx.moveTo(plot.x + 14, fy); ctx.lineTo(plot.x + plot.w - 14, fy); ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = '#7fc4e8';
      circle(ctx, plot.x + plot.w - 22, plot.y + 20, 6);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('~', plot.x + plot.w - 22, plot.y + 23);
      ctx.textAlign = 'left';
    }
    drawPlant(ctx, plot, season, time);
    if (isHover) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      rr(ctx, plot.x - 2, plot.y - 2, plot.w + 4, plot.h + 4, 14); ctx.stroke();
    }
  }

  drawGardener(ctx, state, time);

  // continuous watering stream over one plot (screenshot scenes only)
  if (state.shotWater) {
    const p = state.shotWater;
    for (let i = 0; i < 5; i += 1) {
      const fall = ((time * 260 + i * 17) % 56);
      ctx.fillStyle = 'rgba(90, 170, 230, 0.9)';
      circle(ctx, p.x + p.w / 2 - 16 + i * 9, p.y + 8 + fall, 3.5);
    }
  }

  // particles
  for (const p of state.fx) {
    const life = 1 - p.age / p.maxAge;
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(90, 170, 230, ${life})`;
      circle(ctx, p.x, p.y, 3.5);
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255, 210, 62, ${life})`;
      drawStar(ctx, p.x, p.y, 5 * life + 2);
    } else if (p.kind === 'text') {
      ctx.fillStyle = `rgba(46, 74, 47, ${life})`;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.textAlign = 'left';
    }
  }

  // toast
  if (state.toast && state.time < state.toastUntil) {
    ctx.fillStyle = 'rgba(46, 74, 47, 0.88)';
    const w = ctx.measureText(state.toast).width + 28;
    rr(ctx, VIEW.width / 2 - w / 2, VIEW.height - 52, w, 34, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, VIEW.height - 30);
    ctx.textAlign = 'left';
  }

  drawHud(ctx, state);

  // overlays
  if (!state.started) {
    ctx.fillStyle = 'rgba(30, 50, 30, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#f7f3e3';
    rr(ctx, 340, 170, 600, 380, 18); ctx.fill();
    ctx.fillStyle = '#2e4a2f';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sunny Patch', 640, 250);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#6a7a5a';
    ctx.fillText('a little garden game', 640, 282);
    ctx.fillStyle = '#2e4a2f';
    ctx.font = '17px sans-serif';
    ctx.fillText('Plant seeds in the beds. Water them every day.', 640, 340);
    ctx.fillText('Harvest ripe crops and sell them for coins.', 640, 368);
    ctx.fillText('Harvest 12 crops before the festival!', 640, 396);
    ctx.fillStyle = '#2e7d32';
    rr(ctx, 490, 430, 300, 52, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Click to start', 640, 464);
    ctx.textAlign = 'left';
  }
  if (state.won) {
    ctx.fillStyle = 'rgba(30, 50, 30, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#f7f3e3';
    rr(ctx, 380, 220, 520, 280, 18); ctx.fill();
    ctx.fillStyle = '#2e4a2f';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Harvest Festival!', 640, 300);
    ctx.font = '18px sans-serif';
    ctx.fillText(`You harvested ${state.harvestedTotal} crops in ${state.day} days`, 640, 344);
    ctx.fillText(`and earned ${state.coins} coins. The village feasts!`, 640, 372);
    ctx.fillStyle = '#2e7d32';
    rr(ctx, 490, 410, 300, 52, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Press R to play again', 640, 444);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function updateFx(state, dt) {
  for (const p of state.fx) {
    p.age += dt;
    if (p.kind === 'drop') { p.y += 260 * dt; p.x += p.vx * dt; }
    if (p.kind === 'spark') { p.y -= 30 * dt; p.x += Math.sin(p.age * 6) * 12 * dt; }
    if (p.kind === 'text') p.y -= 34 * dt;
  }
  state.fx = state.fx.filter((p) => p.age < p.maxAge);
}

export function burstDrops(state, x, y) {
  for (let i = 0; i < 12; i += 1) {
    state.fx.push({ kind: 'drop', x: x - 14 + i * 3, y: y - 26, vx: (i - 6) * 4, age: 0, maxAge: 0.55 });
  }
}

export function burstSparks(state, x, y) {
  for (let i = 0; i < 10; i += 1) {
    state.fx.push({ kind: 'spark', x: x + (i - 5) * 6, y: y - 10 - (i % 3) * 8, age: 0, maxAge: 0.8 });
  }
}

export function floatText(state, x, y, text) {
  state.fx.push({ kind: 'text', x, y, text, age: 0, maxAge: 1.4 });
}

export function toast(state, message, seconds = 2.2) {
  state.toast = message;
  state.toastUntil = state.time + seconds;
}
