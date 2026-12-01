// Sprout & Seasons — everything drawn on the canvas: the garden beds,
// crops at every growth stage, the watering can in hand, the seed and
// harvest inventory, and the season calendar. No images, all flat shapes.

import {
  BED_COUNT, BED_GAP_X, BED_GAP_Y, BED_H, BED_W, CROP_KEYS, CROPS,
  DAYS_PER_SEASON, DAY_SECONDS, GARDEN_X, GARDEN_Y, GOAL_COINS, HINT_Y,
  PLOT, PLOT_COUNT, PLOT_GAP, SEASONS, SIDE_W, SIDE_X, TOP_H, VIEW,
} from './config.js';
import { dayOf, growthStage, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, seasonName } from './world.js';

export function plotRect(index) {
  const bed = Math.floor(index / 6);
  const within = index % 6;
  const col = within % 3;
  const row = Math.floor(within / 3);
  const bx = GARDEN_X + (bed % 2) * (BED_W + BED_GAP_X);
  const by = GARDEN_Y + Math.floor(bed / 2) * (BED_H + BED_GAP_Y);
  return {
    x: bx + col * (PLOT + PLOT_GAP),
    y: by + row * (PLOT + PLOT_GAP),
    w: PLOT,
    h: PLOT,
  };
}

export function seedRowRect(i) {
  return { x: SIDE_X + 8, y: 222 + i * 52, w: SIDE_W - 16, h: 46 };
}

export function canRowRect() {
  return { x: SIDE_X + 8, y: 150, w: SIDE_W - 16, h: 40 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, plot, rect) {
  const crop = CROPS[plot.crop];
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 14;
  const stage = growthStage(plot);
  if (stage === 4) {
    ctx.strokeStyle = '#6d4c2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, base);
    ctx.quadraticCurveTo(cx - 18, base - 22, cx - 26, base - 26);
    ctx.moveTo(cx + 10, base);
    ctx.quadraticCurveTo(cx + 16, base - 18, cx + 24, base - 20);
    ctx.stroke();
    ctx.fillStyle = '#8a6d3b';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('withered', cx, rect.y + 16);
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#3a2a18';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 12 + i * 12, base - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 1 ? 22 : stage === 2 ? 40 : 56;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - height);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaf = (dx, dy, s) => {
    ctx.beginPath();
    ctx.ellipse(cx + dx, base - dy, 12 * s, 6 * s, dx >= 0 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
  };
  leaf(-14, height * 0.45, stage === 1 ? 0.7 : 1);
  leaf(14, height * 0.6, stage === 1 ? 0.7 : 1);
  if (stage >= 2) leaf(0, height * 0.85, 1.1);
  if (stage === 2) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx - 8, base - height * 0.7, 4, 0, Math.PI * 2);
    ctx.arc(cx + 9, base - height * 0.55, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    const fruits = plot.crop === 'pumpkin'
      ? [[-14, 8, 13], [12, 10, 11]]
      : [[-13, 8, 8], [11, 6, 8], [0, -6, 7]];
    for (const [dx, dy, r] of fruits) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - height + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff8d0';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY', cx, rect.y + 15);
  }
}

function drawCan(ctx, x, y, pouring, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8dbf';
  roundRect(ctx, -16, -12, 34, 24, 7);
  ctx.fill();
  ctx.fillStyle = '#4a7aa8';
  ctx.fillRect(14, -8, 16, 6);
  ctx.beginPath();
  ctx.moveTo(28, -6);
  ctx.lineTo(40, 2);
  ctx.lineTo(28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a7aa8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.arc(40, 6, 3, 0, Math.PI * 2);
  ctx.fill();
  if (pouring) {
    ctx.fillStyle = '#7ec8e3';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(40 + (i % 2) * 5 - 2, 14 + i * 9, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#2d4a22';
  ctx.fillRect(0, 0, VIEW.w, TOP_H);
  ctx.fillStyle = '#f5f1e6';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sprout & Seasons', 24, 38);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3b8';
  ctx.fillText('Grow it. Water it. Sell it before winter ends.', 24, 64);

  const calX = 470;
  const calW = 420;
  const segW = calW / 4;
  for (let i = 0; i < 4; i += 1) {
    const s = SEASONS[i];
    const x = calX + i * segW;
    const current = seasonName(world) === s.name;
    ctx.fillStyle = current ? s.tint : '#3c5a34';
    roundRect(ctx, x + 3, 14, segW - 6, 30, 8);
    ctx.fill();
    ctx.fillStyle = current ? '#1d2f16' : '#d9e8c8';
    ctx.font = (current ? 'bold ' : '') + '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + segW / 2, 34);
  }
  const seasonIndex = SEASONS.findIndex((s) => s.name === seasonName(world));
  const intoSeason = world.time - seasonIndex * 45;
  const dayInSeason = Math.min(DAYS_PER_SEASON, Math.floor(intoSeason / DAY_SECONDS) + 1);
  ctx.fillStyle = '#f5f1e6';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Day ${dayOf(world.time)} of 36 · ${seasonName(world)} day ${dayInSeason} of 9`, calX + calW / 2, 66);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`🪙 ${world.coins}`, 1256, 40);
  ctx.fillStyle = '#cfe3b8';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Goal ${GOAL_COINS} · Earned ${world.earned}`, 1256, 66);
}

function drawSidebar(ctx, world) {
  ctx.fillStyle = '#f5f1e6';
  roundRect(ctx, SIDE_X, 100, SIDE_W, 552, 12);
  ctx.fill();
  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tools', SIDE_X + 16, 126);

  const can = canRowRect();
  const canSelected = world.selected === 'can';
  ctx.fillStyle = canSelected ? '#dcecc8' : '#eef3e4';
  roundRect(ctx, can.x, can.y, can.w, can.h, 8);
  ctx.fill();
  ctx.strokeStyle = canSelected ? '#5b8dbf' : '#b9c9a8';
  ctx.lineWidth = canSelected ? 3 : 1;
  ctx.stroke();
  drawCan(ctx, can.x + 30, can.y + 20, false, 0.7);
  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Watering can', can.x + 56, can.y + 25);
  ctx.textAlign = 'right';
  ctx.fillText('[5]', can.x + can.w - 10, can.y + 25);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Seed shop — click to select, buy', SIDE_X + 16, 212);
  for (let i = 0; i < CROP_KEYS.length; i += 1) {
    const key = CROP_KEYS[i];
    const crop = CROPS[key];
    const r = seedRowRect(i);
    const selected = world.selected === key;
    ctx.fillStyle = selected ? '#dcecc8' : '#eef3e4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#7fb069' : '#b9c9a8';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(r.x + 22, r.y + 23, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 22, r.y + 23, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d4a22';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${crop.name}  ×${world.seeds[key]}`, r.x + 40, r.y + 20);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#5a6b4d';
    ctx.fillText(`🪙${crop.seedCost} seed · sells 🪙${crop.sellPrice} · loves ${crop.season}`, r.x + 40, r.y + 38);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2d4a22';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`[${crop.seedKey}]`, r.x + r.w - 10, r.y + 26);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Harvest basket', SIDE_X + 16, 452);
  let y = 478;
  for (const key of CROP_KEYS) {
    const crop = CROPS[key];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(SIDE_X + 24, y - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d4a22';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${crop.plural}: ${world.harvest[key]}`, SIDE_X + 40, y);
    y += 26;
  }
  ctx.fillStyle = '#5a6b4d';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Harvests sell at once —', SIDE_X + 16, y + 8);
  ctx.fillText('spend coins on more seeds!', SIDE_X + 16, y + 26);
}

export function drawWorld(ctx, world) {
  const season = SEASONS.find((s) => s.name === seasonName(world));
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#8fbf6f';
  ctx.fillRect(0, TOP_H, VIEW.w, VIEW.h - TOP_H);

  drawTopBar(ctx, world);

  for (let b = 0; b < BED_COUNT; b += 1) {
    const bx = GARDEN_X + (b % 2) * (BED_W + BED_GAP_X);
    const by = GARDEN_Y + Math.floor(b / 2) * (BED_H + BED_GAP_Y);
    ctx.fillStyle = '#a9805a';
    roundRect(ctx, bx - 10, by - 10, BED_W + 20, BED_H + 20, 14);
    ctx.fill();
    ctx.fillStyle = '#8a6a44';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Bed ${b + 1}`, bx + 2, by - 14);
  }
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const plot = world.plots[i];
    const r = plotRect(i);
    const moist = plot.moisture / 100;
    ctx.fillStyle = plot.withered ? '#7a5a38' : `rgb(${Math.round(92 - moist * 30)}, ${Math.round(66 - moist * 18)}, ${Math.round(44 - moist * 8)})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    for (let s = 0; s < 5; s += 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.arc(r.x + 12 + plot.speckles[s] * (r.w - 24), r.y + 12 + plot.speckles[(s + 2) % 5] * (r.h - 24), 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plot.crop) drawCrop(ctx, plot, r);
    if (plot.crop && !plot.withered) {
      ctx.fillStyle = '#dfe9f2';
      ctx.fillRect(r.x + 8, r.y + r.h - 10, r.w - 16, 4);
      ctx.fillStyle = '#5b8dbf';
      ctx.fillRect(r.x + 8, r.y + r.h - 10, (r.w - 16) * (plot.moisture / 100), 4);
    }
  }

  for (const d of world.drops) {
    const r = plotRect(d.plot);
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2 + d.x, r.y + 10 + d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSidebar(ctx, world);

  ctx.fillStyle = '#2d4a22';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a plot: plant the selected seed · water with the can · harvest when READY · clear withered plants. Keys 1–4 seeds, 5 can, P pause, R restart, M mute.', 24, HINT_Y + 14);

  if (world.message) {
    ctx.fillStyle = 'rgba(45,74,34,0.9)';
    roundRect(ctx, 24, HINT_Y - 34, 560, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#f5f1e6';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(world.message, 36, HINT_Y - 16);
  }

  if (world.screen === SCREEN_PLAY) {
    drawCan(ctx, world.mouse.x, world.mouse.y, world.watering);
  }
}

export function drawTitle(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(20,40,16,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5f1e6';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('Sprout & Seasons', VIEW.w / 2, 220);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#dcecc8';
  ctx.fillText('A year in the garden. Four seasons, four crops, one watering can.', VIEW.w / 2, 268);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#f5f1e6';
  ctx.fillText('Plant seeds, keep the soil wet, harvest at the right moment,', VIEW.w / 2, 330);
  ctx.fillText(`and earn ${GOAL_COINS} coins before winter ends.`, VIEW.w / 2, 358);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Click or press Enter to start', VIEW.w / 2, 430);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3b8';
  ctx.fillText('Mouse: plant · water · harvest — Keys 1–4 seeds · 5 can · P pause · R restart · M mute', VIEW.w / 2, 480);
}

export function drawOver(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(20,40,16,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = world.won ? '#ffd94d' : '#f5f1e6';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText(world.won ? 'A bumper year!' : 'The year is over', VIEW.w / 2, 240);
  ctx.fillStyle = '#f5f1e6';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(world.won
    ? `You earned ${world.coins} coins — the ${GOAL_COINS}-coin goal is beaten.`
    : `You earned ${world.coins} coins of the ${GOAL_COINS}-coin goal.`, VIEW.w / 2, 300);
  const total = CROP_KEYS.reduce((n, k) => n + world.harvest[k], 0);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`Harvested ${total} crops · spent ${world.spent} coins on seeds · best ${world.best} coins`, VIEW.w / 2, 344);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Press R or click to play again', VIEW.w / 2, 420);
}

export function draw(ctx, world) {
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'over') drawOver(ctx, world);
  else drawWorld(ctx, world);
}
