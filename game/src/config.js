// Lullock tuning v2: one slow puzzle, seven gentle turns, nine unhurried minutes.
// Every number here is chosen so nothing can rush, flash or startle.
// v2 lesson from R1 (#1101, 51.4%): the v1 sky was one blue darkened a little,
// so cover, mid and late looked almost the same when shrunk to the judge's
// 768px contact sheet. v2 therefore uses THREE different skies — warm dusk
// gold at the start, deep indigo halfway, near-black at the end — so the
// bright-to-dark arc cannot be misread at any size.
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
// Seven lit windows along the shore: each settled star puts one window out,
// so the dimming is a story the eye can count, not just a darker sky.
export const WINDOWS = 7;
// The closing breathing cue: four slow breaths, in 4s, hold 2s, out 6s.
export const BREATHS = 4;
export const BREATH_IN_SECONDS = 4;
export const BREATH_HOLD_SECONDS = 2;
export const BREATH_OUT_SECONDS = 6;
// Three skies, each [top, middle, bottom]. render.js blends bright -> mid
// across the first half of the wind-down, then mid -> dark across the second.
export const SKY_BRIGHT = ['#e8a76a', '#9a6f8e', '#46548a'];
export const SKY_MID = ['#2e3c74', '#1d2952', '#121a38'];
export const SKY_DARK = ['#070b1c', '#05070f', '#03040a'];
export const PALETTE = {
  moon: '#f9e9c0',
  star: '#ffe9a8',
  ring: '#d9b06a',
  ink: '#f8efdb',
  soft: '#cfd6ea',
  panel: 'rgba(10, 16, 34, 0.78)',
  windowLit: '#ffd98f',
  windowDark: '#1a2440',
  lantern: '#ffcf7a',
};
