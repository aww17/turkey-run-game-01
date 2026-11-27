import { STEP, BEST_KEY } from './config.js';
import { hashSeed, mulberry32 } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { configureShot, getShot, shotControls } from './shots.js';

const canvas = document.querySelector('#game'); const status = document.querySelector('#status'); const input = createInput(canvas); const audio = createAudio(); const renderer = createRenderer(canvas); const shot = getShot(); const random = mulberry32(hashSeed(shot?.seed ?? Date.now())); const world = createWorld(random);
let best = Number(localStorage.getItem(BEST_KEY) || 0); let last = performance.now(); let accumulator = 0; let currentScreen = 'title'; let autoClock = 0;

function announce(message) { status.textContent = message; }
function setScreen(screen) { if (currentScreen === screen) return; currentScreen = screen; announce(screen === 'play' ? 'Run started.' : screen === 'paused' ? 'Game paused.' : screen === 'over' ? (world.state.flags.escaped ? 'Escaped through the kitchen window!' : 'Caught for dinner.') : 'Title screen.'); }
function start() { audio.prime(); world.reset(); setScreen('play'); }
function updateBest() { if (world.state.screen === 'over' && world.state.score > best) { best = world.state.score; localStorage.setItem(BEST_KEY, String(best)); } }
function actionForFrame() { if (shot && world.state.screen === 'play') return shotControls(world); return { left: input.held.left, right: input.held.right, down: input.held.down, jump: input.consume('jump') }; }
function handleGlobalActions() {
  if (input.consume('mute')) { const muted = audio.toggleMute(); announce(muted ? 'Sound muted.' : 'Sound on.'); }
  if (input.consume('pause')) { if (world.state.screen === 'play') { world.state.screen = 'paused'; setScreen('paused'); } else if (world.state.screen === 'paused') { world.state.screen = 'play'; setScreen('play'); } }
  if (world.state.screen === 'title' && input.consume('jump')) start(); if (world.state.screen === 'over' && input.consume('jump')) start();
}
function step(dt) {
  handleGlobalActions();
  if (world.state.screen === 'play') { world.update(dt, actionForFrame()); if (world.state.flags.jump) audio.jump(); if (world.state.flags.pickup) audio.pickup(); if (world.state.flags.hit || world.state.flags.pot) audio.hit(); if (world.state.flags.knife) audio.knife(); if (world.state.flags.oven) audio.oven(); if (world.state.flags.surge) audio.surge(); if (world.state.flags.stageClear) audio.clear(); if (world.state.screen === 'over') { updateBest(); if (world.state.flags.escaped) audio.escaped(); else audio.caught(); } }
  setScreen(world.state.screen);
}
function paint() { renderer.draw(world.state, best, performance.now() / 1000); }

if (shot) { configureShot(world, shot.name); announce(shot.name === 'start' ? 'Title screen. Press Space to begin.' : shot.name === 'play' ? 'Farmyard run. Fence ahead!' : shot.name === 'kitchen' ? 'Kitchen stage. Watch the oven!' : 'Escape run in progress!'); }
canvas.addEventListener('pointerdown', () => { audio.prime(); if (world.state.screen === 'title' || world.state.screen === 'over') start(); });
window.addEventListener('blur', () => { if (world.state.screen === 'play') { world.state.screen = 'paused'; setScreen('paused'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && world.state.screen === 'play') { world.state.screen = 'paused'; setScreen('paused'); } });
window.addEventListener('resize', () => renderer.resize()); renderer.resize();

window.__game = {};
function publish() { window.__game = { screen: world.state.screen, score: world.state.score, distance: world.state.distance, lives: world.state.lives, farmerGap: world.state.farmerGap, stage: world.state.stageIndex === 0 ? 'farmyard' : world.state.stageIndex === 1 ? 'barn' : 'kitchen', escaped: world.state.flags.escaped }; }
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000); last = now; accumulator += elapsed; autoClock += elapsed; while (accumulator >= STEP) { step(STEP); accumulator -= STEP; } paint(); publish();
  if (shot && !window.__shotReady && autoClock > (shot.name === 'end' ? 0.35 : 0.9)) {
    if (shot.name === 'end') {
      world.reset();
      let ticks = 0; const hits = [];
      while (world.state.screen === 'play' && ticks < 30000) { world.update(STEP, shotControls(world)); if (world.state.flags.hit) hits.push(world.state.obstacles.find((item) => item.hit && Math.abs(item.distance - world.state.distance) < 3)?.kind ?? 'unknown'); ticks++; }
      updateBest(); setScreen(world.state.screen); console.info(`escape autopilot ticks=${ticks} distance=${world.state.distance.toFixed(1)} state=${world.state.screen} hits=${hits.join(',') || 'none'}`);
    }
    paint(); publish(); window.__shotReady = true; return;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
