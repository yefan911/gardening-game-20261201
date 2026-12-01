// Sprout & Seasons — the screenshot scenes behind ?shot=start|play|end.
// Each one plays the real rules forward from a fresh world for a fixed
// time, steered by a simple autopilot (harvest what is ripe, water what is
// dry, plant the in-season seed in empty beds), so every frame is what a
// short game really looks like, and the same seed always gives the same
// frame.

import { CROP_KEYS, CROPS, STEP } from './config.js';
import { actOnPlot, buySeed, createWorld, seasonName, stepWorld } from './world.js';
import { plotRect } from './render.js';

const START_PLANT = [
  // [plot, crop, growth] — a garden mid-season, every stage on show.
  [0, 'carrot', 0.12], [1, 'sunflower', 0.45], [2, 'tomato', 0.75],
  [3, 'pumpkin', 1.0], [4, 'carrot', 0.6], [5, 'sunflower', 0.2],
  [6, 'tomato', 0.35], [7, 'pumpkin', 0.6], [8, 'carrot', 1.0],
  [9, 'sunflower', 0.85], [12, 'tomato', 0.15], [13, 'pumpkin', 0.3],
  [14, 'carrot', 0.5], [18, 'sunflower', 1.0], [19, 'tomato', 0.55],
];
const PLAY_SECONDS = 55;
const END_LIMIT_SECONDS = 200;

/** One autopilot decision per step: harvest, water, plant, in that order. */
function autopilot(world) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.withered) { actOnPlot(world, i); return i; }
    if (plot.crop && plot.growth >= 1) { actOnPlot(world, i); return i; }
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop && !plot.withered && plot.moisture < 35) {
      world.selected = 'can';
      actOnPlot(world, i);
      return i;
    }
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (!plot.crop && !plot.withered) {
      const season = seasonName(world);
      const inSeason = CROP_KEYS.filter((k) => CROPS[k].season === season && world.seeds[k] > 0);
      const affordable = CROP_KEYS.filter((k) => world.seeds[k] > 0);
      const pick = inSeason[0] || affordable[0];
      if (pick) {
        world.selected = pick;
        actOnPlot(world, i);
        return i;
      }
      const cheapest = [...CROP_KEYS].sort((a, b) => CROPS[a].seedCost - CROPS[b].seedCost)[0];
      if (world.coins >= CROPS[cheapest].seedCost) buySeed(world, cheapest);
      return i;
    }
  }
  return -1;
}

function runAutopilot(world, seconds) {
  let lastPlot = -1;
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.screen !== 'play') break;
    lastPlot = autopilot(world);
    stepWorld(world, STEP);
  }
  return lastPlot;
}

function parkCan(world, plotIndex) {
  if (plotIndex < 0) plotIndex = 1;
  const r = plotRect(plotIndex);
  world.mouse.x = r.x + r.w / 2 + 30;
  world.mouse.y = r.y + r.h / 2 - 10;
  world.selected = 'can';
  world.watering = true;
  const plot = world.plots[plotIndex];
  if (plot && plot.crop && !plot.withered) plot.moisture = Math.min(100, plot.moisture + 40);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and leave the world showing that frame.
 */
export function stageShot(name, world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  if (name !== 'play' && name !== 'end') {
    for (const [index, crop, growth] of START_PLANT) {
      const plot = world.plots[index];
      plot.crop = crop;
      plot.growth = growth;
      plot.moisture = 55;
    }
    world.screen = 'title';
    return;
  }
  world.screen = 'play';
  if (name === 'end') {
    runAutopilot(world, END_LIMIT_SECONDS);
    world.watering = false;
    return;
  }
  const lastPlot = runAutopilot(world, PLAY_SECONDS);
  parkCan(world, lastPlot);
}
