// LullockRender: every screen of the wind-down, drawn on one canvas.
// The whole scene is multiplied by the dim level, so the screenshots show the
// same bay getting softer from the bright opening to the dim end — never a jump.
// Text stays large and high-contrast even at the dimmest step.
import { FIELD, TURNS, SESSION_MINUTES, BREATHS } from './config.js';
import { PALETTE } from './config.js';
import { dimLevel, volumeLevel, wrapAngle } from './world.js';
import { whisperForTurn, CONSTELLATION } from './characters.js';
import { breathPhase, breathLabel } from './breathing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_GOODNIGHT = 'goodnight';

function dimColor(hex, dim) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * dim);
  const g = Math.round(((n >> 8) & 255) * dim);
  const b = Math.round((n & 255) * dim);
  return `rgb(${r},${g},${b})`;
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}
function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawScene(ctx, world, screen, cue, time) {
  const dim = screen === SCREEN_TITLE ? 1 : dimLevel(world);
  const w = FIELD.width;
  const h = FIELD.height;
  // Sky: dusk blue at the start, deep night blue by the end.
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, dimColor(PALETTE.skyTop, 0.35 + 0.65 * dim));
  sky.addColorStop(1, dimColor(PALETTE.skyBottom, 0.35 + 0.65 * dim));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // Sky stars, twinkling slowly.
  for (let i = 0; i < 60; i += 1) {
    const x = (i * 211) % w;
    const y = (i * 97) % 300 + 20;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.4 + i));
    ctx.globalAlpha = tw * (0.35 + 0.65 * dim);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low and soft over the bay.
  ctx.globalAlpha = 0.25 + 0.75 * dim;
  ctx.fillStyle = dimColor(PALETTE.moon, 0.4 + 0.6 * dim);
  ctx.beginPath();
  ctx.arc(1060, 150, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.12 + 0.5 * dim;
  ctx.beginPath();
  ctx.arc(1060, 150, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // The bay and the lantern house of Teluk Senja.
  ctx.fillStyle = dimColor('#233a5e', 0.4 + 0.6 * dim);
  ctx.fillRect(0, 560, w, 160);
  ctx.fillStyle = dimColor('#16233d', 0.4 + 0.6 * dim);
  ctx.fillRect(120, 470, 150, 90);
  ctx.beginPath();
  ctx.moveTo(110, 470);
  ctx.lineTo(195, 420);
  ctx.lineTo(280, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dimColor('#f6e7c1', 0.3 + 0.7 * dim);
  ctx.fillRect(178, 492, 34, 44); // the lantern window, glowing warm
  ctx.fillStyle = dimColor('#c9a86a', 0.4 + 0.6 * dim);
  ctx.fillRect(60, 560, 420, 10); // the jetty
  // The breathing cue has its own centre label; the ring's stays hidden there.
  drawRing(ctx, world, dim, time, screen !== SCREEN_BREATH && screen !== SCREEN_GOODNIGHT);
  if (screen === SCREEN_TITLE) drawTitle(ctx, dim);
  else if (screen === SCREEN_PLAY) drawPlayHud(ctx, world, dim);
  else if (screen === SCREEN_BREATH) drawBreath(ctx, world, cue, dim);
  else if (screen === SCREEN_GOODNIGHT) drawGoodnight(ctx, world, dim);
}

function drawRing(ctx, world, dim, time, showCentre = true) {
  const cx = 640;
  const cy = 300;
  const radius = 165;
  ctx.save();
  ctx.translate(cx, cy);
  // Outer ring.
  ctx.globalAlpha = 0.5 + 0.5 * dim;
  ctx.strokeStyle = dimColor(PALETTE.ring, 0.45 + 0.55 * dim);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 16, 0, Math.PI * 2);
  ctx.stroke();
  // Notches: the seven places a star must rest.
  for (const star of world.stars) {
    const x = Math.cos(star.notch) * radius;
    const y = Math.sin(star.notch) * radius;
    ctx.fillStyle = star.locked ? dimColor('#ffe9a8', 0.5 + 0.5 * dim) : dimColor('#8fa0c4', 0.4 + 0.6 * dim);
    ctx.beginPath();
    ctx.arc(x, y, star.locked ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stars riding the ring, turning with it.
  ctx.rotate(world.ringAngle);
  for (const star of world.stars) {
    if (star.locked) continue;
    const x = Math.cos(star.angle) * radius;
    const y = Math.sin(star.angle) * radius;
    const pulse = 1 + 0.12 * Math.sin(time * 1.2 + star.angle * 3);
    ctx.fillStyle = dimColor(PALETTE.star, 0.5 + 0.5 * dim);
    drawStar(ctx, x, y, 13 * pulse);
  }
  ctx.restore();
  // Locked stars stay at their notches, shining.
  ctx.save();
  ctx.translate(cx, cy);
  for (const star of world.stars) {
    if (!star.locked) continue;
    const x = Math.cos(star.notch) * radius;
    const y = Math.sin(star.notch) * radius;
    ctx.fillStyle = dimColor('#ffe9a8', 0.6 + 0.4 * dim);
    drawStar(ctx, x, y, 15);
  }
  ctx.restore();
  // Centre label: the constellation being settled.
  if (showCentre) {
    text(ctx, CONSTELLATION, cx, cy - 8, 26, dimColor(PALETTE.ink, 0.45 + 0.55 * dim), 'center');
    text(ctx, `${world.settled} of ${TURNS} stars settled`, cx, cy + 26, 19, dimColor(PALETTE.soft, 0.45 + 0.55 * dim), 'center');
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMeters(ctx, world, dim, x, y) {
  const volume = volumeLevel(world);
  panel(ctx, x, y, 330, 92);
  text(ctx, `LIGHT  ${Math.round(dim * 100)}%`, x + 18, y + 24, 19, PALETTE.ink);
  meter(ctx, x + 18, y + 38, 294, dim);
  text(ctx, `LULLABY  ${Math.round(volume * 100)}%`, x + 18, y + 70, 19, PALETTE.ink);
  meter(ctx, x + 18, y + 84 - 8, 294, volume);
}
function meter(ctx, x, y, w, value) {
  ctx.fillStyle = 'rgba(185,196,222,0.25)';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = '#f6e7c1';
  ctx.fillRect(x, y, Math.max(6, w * value), 8);
}

function drawTitle(ctx, dim) {
  panel(ctx, 300, 88, 680, 150);
  text(ctx, 'LULLOCK', 640, 132, 54, PALETTE.ink, 'center', '700');
  text(ctx, 'The Keeper\u2019s Lantern  ·  Teluk Senja', 640, 176, 24, PALETTE.soft, 'center');
  text(ctx, '1 puzzle  ·  7 slow turns  ·  9 minutes  ·  0 score  ·  0 timer  ·  0 rush', 640, 210, 21, PALETTE.ink, 'center');
  panel(ctx, 380, 560, 520, 96);
  text(ctx, 'Turn the moon ring. Settle seven stars.', 640, 588, 23, PALETTE.ink, 'center');
  text(ctx, 'Drag the ring, or press \u2190  \u2192  — slowly. No rush.', 640, 622, 20, PALETTE.soft, 'center');
  text(ctx, 'Click anywhere to begin the wind-down', 640, 668, 20, dimColor(PALETTE.ink, 0.4 + 0.6 * dim), 'center');
}

function drawPlayHud(ctx, world, dim) {
  panel(ctx, 24, 20, 560, 64);
  text(ctx, 'LULLOCK — The Keeper\u2019s Lantern', 44, 44, 24, PALETTE.ink, 'left', '700');
  text(ctx, `TURN ${Math.min(world.settled + 1, TURNS)} / ${TURNS}  ·  ${SESSION_MINUTES} unhurried minutes`, 44, 68, 18, PALETTE.soft);
  drawMeters(ctx, world, dim, 926, 20);
  const whisper = whisperForTurn(Math.max(1, world.settled));
  panel(ctx, 300, 620, 680, 72);
  text(ctx, `${whisper.name} — ${whisper.role}`, 640, 644, 19, PALETTE.soft, 'center');
  text(ctx, `\u201c${whisper.line}\u201d`, 640, 672, 22, PALETTE.ink, 'center');
  text(ctx, 'Drag the ring  ·  \u2190 \u2192 turn slowly  ·  a star settles only when the ring moves gently', 640, 520, 18, dimColor(PALETTE.soft, 0.45 + 0.55 * dim), 'center');
}

function drawBreath(ctx, world, cue, dim) {
  const { phase, progress } = breathPhase(cue);
  const radius = phase === 'in' ? 70 + 90 * progress : phase === 'hold' ? 160 : 160 - 90 * progress;
  panel(ctx, 330, 36, 620, 92);
  text(ctx, 'The Swan is settled. Now breathe.', 640, 66, 28, PALETTE.ink, 'center', '700');
  text(ctx, `Breath ${cue.breath} of ${BREATHS}  ·  in 4s  ·  hold 2s  ·  out 6s`, 640, 100, 20, PALETTE.soft, 'center');
  // A near-solid moon disc: it covers the ring's centre label so the breathing
  // cue reads cleanly, with nothing showing through it.
  ctx.globalAlpha = 0.96;
  ctx.fillStyle = dimColor(PALETTE.moon, 0.85);
  ctx.beginPath();
  ctx.arc(640, 330, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = dimColor(PALETTE.ink, 0.5 + 0.5 * dim);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 330, radius + 14, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, breathLabel(phase), 640, 330, 34, '#10182e', 'center', '700');
  drawMeters(ctx, world, 0.16, 926, 20);
  text(ctx, 'Light 16%  ·  Lullaby 8%  ·  the room is ready for sleep', 640, 620, 20, dimColor(PALETTE.soft, 0.5 + 0.5 * dim), 'center');
}

function drawGoodnight(ctx, world, dim) {
  panel(ctx, 300, 90, 680, 200);
  text(ctx, 'Goodnight.', 640, 140, 52, PALETTE.ink, 'center', '700');
  text(ctx, `${CONSTELLATION} is settled over Teluk Senja.`, 640, 186, 24, PALETTE.soft, 'center');
  text(ctx, 'Mira lowers the lantern. The bay sleeps.', 640, 218, 22, PALETTE.ink, 'center');
  text(ctx, 'Breathe whenever you need it — the moon keeps your place.', 640, 252, 19, PALETTE.soft, 'center');
  panel(ctx, 300, 320, 680, 170);
  text(ctx, 'TONIGHT\u2019S WIND-DOWN', 640, 352, 20, PALETTE.soft, 'center', '700');
  text(ctx, `7 slow turns  ·  ${SESSION_MINUTES} minutes  ·  7 of 7 stars settled`, 640, 392, 23, PALETTE.ink, 'center');
  text(ctx, 'Light 100% \u2192 16%    ·    Lullaby 100% \u2192 8%', 640, 428, 23, PALETTE.ink, 'center');
  text(ctx, 'No score. No timer. No rush. Just sleep.', 640, 464, 21, PALETTE.soft, 'center');
  text(ctx, 'Press R to wind down again', 640, 540, 20, dimColor(PALETTE.ink, 0.45 + 0.55 * dim), 'center');
  void dim;
}
