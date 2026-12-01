// Sprout & Seasons — mouse and keyboard input. Clicks on the garden act
// on plots; clicks on the sidebar pick a tool or buy a seed; keys do the
// same without a mouse. Returns the live pointer state the renderer draws.

import { CROP_KEYS, CROPS } from './config.js';
import { canRowRect, plotRect, seedRowRect } from './render.js';
import { actOnPlot, buySeed } from './world.js';
import { ensureAudio, sounds, toggleMute } from './audio.js';

export function bindInput(canvas, world) {
  const ui = { mouse: world.mouse, watering: false };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function plotAt(x, y) {
    for (let i = 0; i < 24; i += 1) {
      const r = plotRect(i);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
    }
    return -1;
  }

  function sidebarAt(x, y) {
    const can = canRowRect();
    if (x >= can.x && x < can.x + can.w && y >= can.y && y < can.y + can.h) return 'can';
    for (let i = 0; i < CROP_KEYS.length; i += 1) {
      const r = seedRowRect(i);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return CROP_KEYS[i];
    }
    return null;
  }

  function playSound(action) {
    if (action === 'plant') sounds.plant();
    else if (action === 'water') sounds.water();
    else if (action === 'harvest') { sounds.harvest(); sounds.coin(); }
    else if (action === 'clear') sounds.click();
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    world.mouse.x = p.x;
    world.mouse.y = p.y;
  });

  canvas.addEventListener('mousedown', (event) => {
    ensureAudio();
    const p = canvasPos(event);
    world.mouse.x = p.x;
    world.mouse.y = p.y;
    if (world.screen === 'title') {
      world.screen = 'play';
      sounds.season();
      return;
    }
    if (world.screen === 'over') {
      world.screen = 'title';
      return;
    }
    if (world.paused) return;
    const side = sidebarAt(p.x, p.y);
    if (side === 'can') {
      world.selected = 'can';
      sounds.click();
      return;
    }
    if (side) {
      if (world.selected === side) {
        if (buySeed(world, side)) { sounds.coin(); }
        else { world.message = `Not enough coins for ${CROPS[side].name} seeds (🪙${CROPS[side].seedCost})`; world.messageTime = 2; }
      } else {
        world.selected = side;
        sounds.click();
      }
      return;
    }
    const plot = plotAt(p.x, p.y);
    if (plot >= 0) {
      const action = actOnPlot(world, plot);
      if (action === 'water') {
        ui.watering = true;
        world.watering = true;
      }
      playSound(action);
      if (action === 'none' && world.selected !== 'can') {
        const crop = CROPS[world.selected];
        if (crop && world.seeds[world.selected] <= 0) {
          world.message = `No ${crop.name} seeds left — click its row again to buy one (🪙${crop.seedCost})`;
          world.messageTime = 2;
        }
      }
    }
  });

  canvas.addEventListener('mouseup', () => {
    ui.watering = false;
    world.watering = false;
  });
  canvas.addEventListener('mouseleave', () => {
    ui.watering = false;
    world.watering = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && world.screen === 'title') {
      ensureAudio();
      world.screen = 'play';
      sounds.season();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && world.screen !== 'title') {
      world.screen = 'title';
      return;
    }
    if (world.screen !== 'play') return;
    if (event.key >= '1' && event.key <= '4') {
      const key = CROP_KEYS[Number(event.key) - 1];
      world.selected = key;
      sounds.click();
    } else if (event.key === '5' || event.key === 'c' || event.key === 'C') {
      world.selected = 'can';
      sounds.click();
    } else if (event.key === 'p' || event.key === 'P') {
      world.paused = !world.paused;
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute();
    }
  });

  return ui;
}
