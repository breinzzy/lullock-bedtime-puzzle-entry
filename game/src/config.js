// Lullock tuning: one slow puzzle, seven gentle turns, nine unhurried minutes.
// Every number here is chosen so nothing can rush, flash or startle.
export const FIELD = { width: 1280, height: 720 };
export const TURNS = 7;
export const SESSION_MINUTES = 9;
// The ring may never turn faster than this: a slow, sleepy pace, enforced in input.js.
export const MAX_TURN_SPEED = 0.32; // radians per second
export const LOCK_TOLERANCE = 0.07; // radians: how close a star must sit to its notch
export const LOCK_MAX_SPEED = 0.22; // the ring must be moving slower than this to lock
// Light and sound fall one soft step per settled star: 100% -> 16% light, 100% -> 8% sound.
export const DIM_START = 1.0;
export const DIM_END = 0.16;
export const VOLUME_START = 1.0;
export const VOLUME_END = 0.08;
// The closing breathing cue: four slow breaths, in 4s, hold 2s, out 6s.
export const BREATHS = 4;
export const BREATH_IN_SECONDS = 4;
export const BREATH_HOLD_SECONDS = 2;
export const BREATH_OUT_SECONDS = 6;
export const PALETTE = {
  skyTop: '#1c2a52',
  skyBottom: '#3d5a8a',
  duskTop: '#2a3560',
  moon: '#f6e7c1',
  star: '#ffe9a8',
  ring: '#c9a86a',
  ink: '#f2ead8',
  soft: '#b9c4de',
  panel: 'rgba(16, 24, 46, 0.72)',
};
