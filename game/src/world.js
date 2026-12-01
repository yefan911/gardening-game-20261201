// Sprout & Seasons — the garden's rules: planting, watering, growth,
// seasons, the calendar, the seed shop and the harvest market.
// Pure state and step logic; drawing lives in render.js, staging in shots.js.

import {
  BED_COUNT, CROP_KEYS, CROPS, DAYS_PER_SEASON, DAY_SECONDS, GOAL_COINS,
  PLOT_COUNT, SEASONS, SEASON_SECONDS, START_COINS, START_SEEDS,
  OVERRIPE_SECONDS,
} from './config.js';
import { mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function seasonMultiplier(seasonName, cropKey) {
  const season = SEASONS.find((s) => s.name === seasonName);
  if (!season) return 1;
  let mult = season.mult;
  if (CROPS[cropKey].season === seasonName) mult *= 1.5;
  return mult;
}

export function seasonOf(timeSeconds) {
  return SEASONS[Math.min(3, Math.floor(timeSeconds / SEASON_SECONDS))];
}

export function dayOf(timeSeconds) {
  return Math.min(36, Math.floor(timeSeconds / DAY_SECONDS) + 1);
}

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({
      crop: null, growth: 0, moisture: 0, withered: false, overripe: 0,
      speckles: Array.from({ length: 5 }, () => rng()),
    });
  }
  const seeds = {};
  const harvest = {};
  for (const key of CROP_KEYS) {
    seeds[key] = START_SEEDS;
    harvest[key] = 0;
  }
  return {
    rng,
    seed,
    screen: SCREEN_TITLE,
    won: false,
    time: 0,
    coins: START_COINS,
    earned: 0,
    spent: 0,
    seeds,
    harvest,
    plots,
    selected: 'can',
    watering: false,
    mouse: { x: 640, y: 360 },
    drops: [],
    message: '',
    messageTime: 0,
    best: 0,
    paused: false,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  Object.assign(world, fresh);
}

// ---- actions ----

export function plant(world, index) {
  const plot = world.plots[index];
  const key = world.selected;
  if (world.screen !== SCREEN_PLAY || !plot || plot.crop || plot.withered) return false;
  if (!CROPS[key] || world.seeds[key] <= 0) return false;
  plot.crop = key;
  plot.growth = 0;
  plot.moisture = 25;
  plot.overripe = 0;
  world.seeds[key] -= 1;
  return true;
}

export function water(world, index) {
  const plot = world.plots[index];
  if (world.screen !== SCREEN_PLAY || !plot || !plot.crop || plot.withered) return false;
  plot.moisture = Math.min(100, plot.moisture + 55);
  for (let i = 0; i < 5; i += 1) {
    world.drops.push({
      x: 0, y: 0, vx: (Math.random() - 0.5) * 30, vy: 90 + Math.random() * 60,
      life: 0.5, plot: index,
    });
  }
  return true;
}

export function harvest(world, index) {
  const plot = world.plots[index];
  if (world.screen !== SCREEN_PLAY || !plot || !plot.crop || plot.withered) return false;
  if (plot.growth < 1) return false;
  const crop = CROPS[plot.crop];
  world.coins += crop.sellPrice;
  world.earned += crop.sellPrice;
  world.harvest[plot.crop] += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  plot.overripe = 0;
  return true;
}

export function clearPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.withered) return false;
  plot.crop = null;
  plot.withered = false;
  plot.growth = 0;
  plot.moisture = 0;
  plot.overripe = 0;
  return true;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (!crop || world.screen !== SCREEN_PLAY) return false;
  if (world.coins < crop.seedCost) return false;
  world.coins -= crop.seedCost;
  world.spent += crop.seedCost;
  world.seeds[key] += 1;
  return true;
}

// The click on a plot does the right thing for its state.
export function actOnPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return 'none';
  if (plot.withered) return clearPlot(world, index) ? 'clear' : 'none';
  if (plot.crop && plot.growth >= 1) return harvest(world, index) ? 'harvest' : 'none';
  if (world.selected === 'can') return water(world, index) ? 'water' : 'none';
  if (!plot.crop) return plant(world, index) ? 'plant' : 'none';
  return water(world, index) ? 'water' : 'none';
}

// ---- simulation ----

export function stepWorld(world, dt) {
  if (world.screen !== SCREEN_PLAY || world.paused) return;
  world.time += dt;
  const season = seasonOf(world.time);
  for (const plot of world.plots) {
    if (!plot.crop || plot.withered) continue;
    if (plot.moisture > 0) {
      plot.moisture = Math.max(0, plot.moisture - dt * 4.5);
      const mult = seasonMultiplier(season.name, plot.crop);
      plot.growth = Math.min(1, plot.growth + (dt * mult) / CROPS[plot.crop].growSeconds);
    }
    if (plot.growth >= 1) {
      plot.overripe += dt;
      if (plot.overripe > OVERRIPE_SECONDS) {
        plot.withered = true;
        plot.overripe = 0;
      }
    }
  }
  for (let i = world.drops.length - 1; i >= 0; i -= 1) {
    const d = world.drops[i];
    d.life -= dt;
    d.y += d.vy * dt;
    d.x += d.vx * dt;
    if (d.life <= 0) world.drops.splice(i, 1);
  }
  if (world.messageTime > 0) world.messageTime -= dt;
  if (world.time >= SEASON_SECONDS * 4) {
    world.screen = SCREEN_OVER;
    world.won = world.coins >= GOAL_COINS;
    world.best = Math.max(world.best, world.coins);
  }
}

export function growthStage(plot) {
  if (!plot.crop) return -1;
  if (plot.withered) return 4;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.55) return 2;
  if (plot.growth >= 0.2) return 1;
  return 0;
}

export function seasonName(world) {
  return seasonOf(world.time).name;
}

export function statusLine(world) {
  if (world.screen === SCREEN_TITLE) return 'Press Enter or click to start your year';
  if (world.screen === SCREEN_OVER) {
    return world.won
      ? `Harvest complete — ${world.coins} coins, goal ${GOAL_COINS} reached!`
      : `The year is over — ${world.coins} coins of the ${GOAL_COINS} goal. Try again!`;
  }
  return `${seasonName(world)} · Day ${dayOf(world.time)} of 36 · Goal ${GOAL_COINS} coins`;
}
