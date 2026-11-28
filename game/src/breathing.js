// BreathingCue: the short closing cue. Four slow breaths — in 4 seconds,
// hold 2, out 6 — drawn as a moon circle that grows as you breathe in and
// shrinks as you breathe out. Nothing to win here; just breathe.
import {
  BREATHS, BREATH_IN_SECONDS, BREATH_HOLD_SECONDS, BREATH_OUT_SECONDS,
} from './config.js';

export const BREATH_CYCLE = BREATH_IN_SECONDS + BREATH_HOLD_SECONDS + BREATH_OUT_SECONDS;

export function createBreathing() {
  return { breath: 0, elapsed: 0, done: false };
}

export function stepBreathing(cue, dt) {
  if (cue.done) return;
  cue.elapsed += dt;
  const total = BREATHS * BREATH_CYCLE;
  if (cue.elapsed >= total) {
    cue.done = true;
    cue.breath = BREATHS;
    return;
  }
  cue.breath = Math.floor(cue.elapsed / BREATH_CYCLE) + 1;
}

// The phase inside the current breath: 'in' | 'hold' | 'out', plus 0..1 progress.
export function breathPhase(cue) {
  const inCycle = cue.elapsed % BREATH_CYCLE;
  if (inCycle < BREATH_IN_SECONDS) return { phase: 'in', progress: inCycle / BREATH_IN_SECONDS };
  if (inCycle < BREATH_IN_SECONDS + BREATH_HOLD_SECONDS) {
    return { phase: 'hold', progress: (inCycle - BREATH_IN_SECONDS) / BREATH_HOLD_SECONDS };
  }
  return {
    phase: 'out',
    progress: (inCycle - BREATH_IN_SECONDS - BREATH_HOLD_SECONDS) / BREATH_OUT_SECONDS,
  };
}

export function breathLabel(phase) {
  if (phase === 'in') return 'Breathe in…';
  if (phase === 'hold') return 'Hold… soft…';
  return 'Breathe out… slow…';
}
