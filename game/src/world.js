// LullockWorld: the one slow rotating puzzle.
// A lantern ring carries seven stars. Turn the ring gently until a star rests
// in its notch; a star only settles while the ring is moving slowly, so there
// is no way to hurry. Each settled star dims the scene one step and quiets
// the lullaby one step. No score, no timer, no fail state.
import {
  TURNS, LOCK_TOLERANCE, LOCK_MAX_SPEED,
  DIM_START, DIM_END, VOLUME_START, VOLUME_END,
} from './config.js';
import { CONSTELLATION } from './characters.js';

export const EVENT_SETTLED = 1;
export const EVENT_COMPLETE = 2;

// Notch angles for the seven stars, spread around the ring like a swan's curve.
const NOTCH_ANGLES = [-2.4, -1.7, -1.0, -0.3, 0.45, 1.2, 1.95];

export function createWorld() {
  return {
    ringAngle: 0,
    ringSpeed: 0,
    settled: 0,
    complete: false,
    stars: NOTCH_ANGLES.map((notch, index) => ({
      notch,
      // Each star starts a little way off its notch, so every turn is a real turn.
      angle: notch + 0.55 + index * 0.06,
      locked: false,
    })),
    lastWhisperTurn: 0,
  };
}

export function dimLevel(world) {
  const t = world.settled / TURNS;
  return DIM_START + (DIM_END - DIM_START) * t;
}
export function volumeLevel(world) {
  const t = world.settled / TURNS;
  return VOLUME_START + (VOLUME_END - VOLUME_START) * t;
}
export function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

// Advance the puzzle one step. `turn` is -1, 0 or 1 from input.js.
// Returns EVENT_SETTLED when a star settles, EVENT_COMPLETE when the seventh does.
export function stepWorld(world, turn, dt) {
  if (world.complete) return 0;
  world.ringSpeed = turn * 0.32;
  world.ringAngle = wrapAngle(world.ringAngle + world.ringSpeed * dt);
  for (const star of world.stars) {
    if (star.locked) continue;
    const gap = Math.abs(wrapAngle(star.angle + world.ringAngle - star.notch));
    if (gap < LOCK_TOLERANCE && Math.abs(world.ringSpeed) < LOCK_MAX_SPEED) {
      star.locked = true;
      world.settled += 1;
      world.lastWhisperTurn = world.settled;
      if (world.settled >= TURNS) {
        world.complete = true;
        return EVENT_COMPLETE;
      }
      return EVENT_SETTLED;
    }
  }
  return 0;
}

export function constellationName() {
  return CONSTELLATION;
}
