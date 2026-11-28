// Lullock main loop: title -> one slow puzzle -> breathing cue -> goodnight.
// ?shot=cover|mid|late|breath stages a deterministic scene for screenshots;
// otherwise the game plays live with drag and arrow keys.
import { FIELD } from './config.js';
import { createWorld, stepWorld, EVENT_SETTLED, EVENT_COMPLETE, dimLevel, volumeLevel } from './world.js';
import { LullockInput } from './input.js';
import { LullabyAudio } from './audio.js';
import { createBreathing, stepBreathing } from './breathing.js';
import { drawScene, SCREEN_TITLE, SCREEN_PLAY, SCREEN_BREATH, SCREEN_GOODNIGHT } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const cue = createBreathing();
const input = new LullockInput(canvas);
const audio = new LullabyAudio();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let screen = SCREEN_TITLE;
let started = false;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

if (shotName) {
  const staged = stageShot(shotName, world, cue);
  screen = staged.screen;
  drawScene(ctx, world, screen, cue, 1.2);
} else {
  canvas.addEventListener('pointerdown', begin, { once: true });
  window.addEventListener('keydown', begin, { once: true });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY && started) {
      const event = stepWorld(world, input.readTurn(), dt);
      if (event === EVENT_SETTLED || event === EVENT_COMPLETE) {
        audio.chime();
        audio.quietTo(volumeLevel(world));
        status.textContent = `${world.settled} of 7 stars settled. Light ${Math.round(dimLevel(world) * 100)} percent.`;
      }
      if (event === EVENT_COMPLETE) screen = SCREEN_BREATH;
    } else if (screen === SCREEN_BREATH) {
      stepBreathing(cue, dt);
      if (cue.done) screen = SCREEN_GOODNIGHT;
    }
    drawScene(ctx, world, screen, cue, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function begin() {
  if (started) return;
  started = true;
  audio.start();
  if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
}
window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    Object.assign(world, createWorld());
    Object.assign(cue, createBreathing());
    screen = SCREEN_TITLE;
    started = false;
  }
});
