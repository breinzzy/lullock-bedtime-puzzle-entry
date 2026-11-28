// The screenshot scenes behind ?shot=cover|mid|late|breath.
// Each one plays the real rules forward from a fresh world with a deterministic
// autopilot that turns the ring slowly toward the next unsettled star, so the
// frame is what a real wind-down looks like at that moment, and the same seed
// always gives the same frame. No scene is drawn by hand for the camera.
// Mid stops the moment the fourth star settles (half dimmed, half quiet);
// late stops when the seventh settles (the room nearly dark).
import { FIELD } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { createBreathing, stepBreathing, BREATH_CYCLE } from './breathing.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_BREATH, SCREEN_GOODNIGHT } from './render.js';

const STEP = 1 / 60;
const COVER_SECONDS = 2;
const MID_SETTLED = 4;
const PLAY_LIMIT_SECONDS = 600;

function autopilot(world) {
  for (const star of world.stars) {
    if (star.locked) continue;
    const gap = star.notch - (star.angle + world.ringAngle);
    let d = gap;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) < 0.05) return 0;
    return d > 0 ? 1 : -1;
  }
  return 0;
}
function playUntil(world, targetSettled) {
  for (let t = 0; t < PLAY_LIMIT_SECONDS; t += STEP) {
    stepWorld(world, autopilot(world), STEP);
    if (world.settled >= targetSettled || world.complete) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw and the
 * breathing cue for it. cover: the title at dusk. mid: four stars settled,
 * the room half dimmed. late: all seven settled, the room nearly dark.
 * breath: the closing breathing cue, second breath, breathing in.
 */
export function stageShot(name, world, cue) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  if (name === 'mid') {
    playUntil(world, MID_SETTLED);
    return { screen: SCREEN_PLAY, cue };
  }
  if (name === 'late') {
    playUntil(world, 7);
    return { screen: SCREEN_PLAY, cue };
  }
  if (name === 'breath') {
    playUntil(world, 7);
    const freshCue = createBreathing();
    Object.assign(cue, freshCue);
    stepBreathing(cue, BREATH_CYCLE + 1.5);
    return { screen: SCREEN_BREATH, cue };
  }
  if (name === 'goodnight') {
    playUntil(world, 7);
    const freshCue = createBreathing();
    Object.assign(cue, freshCue);
    stepBreathing(cue, 99);
    return { screen: SCREEN_GOODNIGHT, cue };
  }
  for (let t = 0; t < COVER_SECONDS; t += STEP) stepWorld(world, 0, STEP);
  void FIELD;
  return { screen: SCREEN_TITLE, cue };
}
