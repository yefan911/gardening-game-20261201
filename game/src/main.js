// Sprout & Seasons — bootstrap and game loop. In normal play the loop runs
// on requestAnimationFrame with a fixed timestep; with ?shot=start|play|end
// the named scene is staged once and drawn once, so a screenshot is a
// deterministic frame of the real game.

import { STEP, VIEW } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
const world = createWorld(seed);

if (shot) {
  stageShot(shot, world);
  draw(ctx, world);
  window.__shotReady = true;
} else {
  bindInput(canvas, world);
  // Debug hooks for local play-testing (read-only state, one step at a time).
  window.__world = world;
  window.__step = (dt) => { stepWorld(world, dt); };
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      stepWorld(world, STEP);
      acc -= STEP;
    }
    draw(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
