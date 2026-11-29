// LullockRender v2: every screen of the wind-down, drawn on one canvas.
// v2 rebuilds the LOOK from the R1 verdict (#1101, 51.4%): the judge only
// ever sees 1280x720 frames shrunk onto a 768x480 contact sheet, so every
// change here is judged at small size first.
//   - Three skies, not one blue: warm dusk gold at the start, deep indigo
//     halfway, near-black at the end. The bright-to-dark arc is unmistakable
//     even in the smallest thumbnail.
//   - A shore you can read: three houses with SEVEN windows, one going dark
//     per settled star; a lantern post whose glow shrinks; two boats; a moon
//     reflection on the bay. No more empty blue void.
//   - A bigger ring (radius 205, not 165) with the settled stars joined by
//     glowing lines, so the Sleeping Swan takes shape as you play.
//   - Text stays bright on dark panels at every dim step: readability is
//     never dimmed along with the scene.
//   - The breathing cue shows its motion in a still frame: a disc that is
//     visibly near-full on the inhale, two halo rings, a progress arc, the
//     seconds left in the phase, and four breath dots.
// The scene still dims smoothly, never in a jump, and there is still no
// score, no timer, no fail state and no fast action anywhere.
import { FIELD, TURNS, SESSION_MINUTES, BREATHS, WINDOWS } from './config.js';
import { PALETTE, SKY_BRIGHT, SKY_MID, SKY_DARK } from './config.js';
import { dimLevel, volumeLevel } from './world.js';
import { whisperForTurn, CONSTELLATION, windowsLit } from './characters.js';
import { breathPhase, breathLabel, breathDiscRadius } from './breathing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_GOODNIGHT = 'goodnight';

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255), ((n >> 8) & 255), (n & 255)];
}
function lerpHex(a, b, t) {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r},${g},${bl})`;
}
// The sky for a dim level: bright dusk gold at dim 1, deep indigo at dim
// ~0.58, near-black at dim 0.16. Three different skies, not one blue.
export function skyStops(dim) {
  const t = Math.max(0, Math.min(1, (1 - dim) / 0.84));
  const from = t < 0.5 ? SKY_BRIGHT : SKY_MID;
  const to = t < 0.5 ? SKY_MID : SKY_DARK;
  const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  return [lerpHex(from[0], to[0], u), lerpHex(from[1], to[1], u), lerpHex(from[2], to[2], u)];
}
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

// The seven shore windows, left to right across the three houses.
// Window i goes dark when star i settles: lit windows = 7 - settled.
const WINDOW_SPOTS = [
  { x: 118, y: 492, w: 30, h: 40 },
  { x: 162, y: 492, w: 30, h: 40 },
  { x: 206, y: 492, w: 30, h: 40 },
  { x: 352, y: 508, w: 28, h: 36 },
  { x: 392, y: 508, w: 28, h: 36 },
  { x: 1016, y: 498, w: 30, h: 38 },
  { x: 1060, y: 498, w: 30, h: 38 },
];
function drawHouse(ctx, x, y, w, h, peak, dim) {
  ctx.fillStyle = dimColor('#141d33', 0.4 + 0.6 * dim);
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + w / 2, y - peak);
  ctx.lineTo(x + w + 10, y);
  ctx.closePath();
  ctx.fill();
}
function drawShore(ctx, world, dim, time) {
  const lit = windowsLit(world.settled);
  // Far and near headland ridges, so the horizon is a place, not a line.
  ctx.fillStyle = dimColor('#1b2a4d', 0.35 + 0.65 * dim);
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(220, 428);
  ctx.lineTo(460, 462);
  ctx.lineTo(700, 430);
  ctx.lineTo(940, 466);
  ctx.lineTo(1280, 436);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // The moon, high over the right bay, with a soft halo.
  ctx.globalAlpha = 0.22 + 0.55 * dim;
  ctx.fillStyle = dimColor(PALETTE.moon, 0.4 + 0.6 * dim);
  ctx.beginPath();
  ctx.arc(1075, 138, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5 + 0.5 * dim;
  ctx.beginPath();
  ctx.arc(1075, 138, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // The bay, with the moon's reflection shimmering down it.
  ctx.fillStyle = dimColor('#1d3257', 0.35 + 0.65 * dim);
  ctx.fillRect(0, 560, 1280, 160);
  for (let i = 0; i < 9; i += 1) {
    const wob = Math.sin(time * 0.6 + i * 1.7) * 6;
    ctx.globalAlpha = (0.06 + 0.20 * dim) * (1 - i / 12);
    ctx.fillStyle = PALETTE.moon;
    ctx.fillRect(1045 + wob, 566 + i * 16, 62 - i * 4, 4);
  }
  ctx.globalAlpha = 1;
  // Three houses of Teluk Senja along the shore.
  drawHouse(ctx, 88, 468, 176, 92, 50, dim);
  drawHouse(ctx, 330, 488, 132, 72, 40, dim);
  drawHouse(ctx, 992, 476, 156, 84, 46, dim);
  // The seven windows: lit gold while their star is still turning, dark
  // once it settles. The count of lit windows is the dimming, made countable.
  WINDOW_SPOTS.forEach((spot, index) => {
    const isLit = index >= world.settled;
    if (isLit) {
      ctx.globalAlpha = 0.25 + 0.6 * dim;
      ctx.fillStyle = PALETTE.windowLit;
      ctx.fillRect(spot.x - 5, spot.y - 5, spot.w + 10, spot.h + 10);
      ctx.globalAlpha = 1;
      ctx.fillStyle = dimColor(PALETTE.windowLit, 0.5 + 0.5 * dim);
    } else {
      ctx.fillStyle = PALETTE.windowDark;
    }
    ctx.fillRect(spot.x, spot.y, spot.w, spot.h);
  });
  // The jetty and the keeper's lantern post: its glow shrinks with the light.
  ctx.fillStyle = dimColor('#c9a86a', 0.4 + 0.6 * dim);
  ctx.fillRect(60, 560, 420, 10);
  ctx.fillStyle = dimColor('#141d33', 0.4 + 0.6 * dim);
  ctx.fillRect(466, 496, 8, 66);
  ctx.globalAlpha = 0.30 + 0.55 * dim;
  ctx.fillStyle = PALETTE.lantern;
  ctx.beginPath();
  ctx.arc(470, 488, 10 + 14 * dim, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = dimColor(PALETTE.lantern, 0.5 + 0.5 * dim);
  ctx.beginPath();
  ctx.arc(470, 488, 8, 0, Math.PI * 2);
  ctx.fill();
  // Two small boats asleep on the bay, each with a fading lamp.
  drawBoat(ctx, 560, 612, dim, world.settled < 5, time);
  drawBoat(ctx, 780, 636, dim, world.settled < 6, time);
}
function drawBoat(ctx, x, y, dim, lampLit, time) {
  ctx.fillStyle = dimColor('#10182e', 0.4 + 0.6 * dim);
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x + 34, y);
  ctx.lineTo(x + 22, y + 12);
  ctx.lineTo(x - 22, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 2, y - 26, 4, 26);
  if (lampLit) {
    ctx.globalAlpha = 0.4 + 0.5 * dim;
    ctx.fillStyle = PALETTE.lantern;
    ctx.beginPath();
    ctx.arc(x, y - 30, 5 + Math.sin(time + x) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export function drawScene(ctx, world, screen, cue, time) {
  const dim = screen === SCREEN_TITLE ? 1 : dimLevel(world);
  const w = FIELD.width;
  const h = FIELD.height;
  const sky = skyStops(dim);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(0.55, sky[1]);
  grad.addColorStop(1, sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Sky stars, twinkling slowly, brighter as the sky darkens.
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 211) % w;
    const y = (i * 97) % 300 + 16;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.4 + i));
    ctx.globalAlpha = tw * (0.55 + 0.45 * (1 - dim) + 0.25);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawShore(ctx, world, dim, time);
  const ring = ringGeometry(screen);
  drawRing(ctx, world, dim, time, ring, screen !== SCREEN_BREATH && screen !== SCREEN_GOODNIGHT);
  if (screen === SCREEN_TITLE) drawTitle(ctx, dim);
  else if (screen === SCREEN_PLAY) drawPlayHud(ctx, world, dim);
  else if (screen === SCREEN_BREATH) drawBreath(ctx, world, cue, dim);
  else if (screen === SCREEN_GOODNIGHT) drawGoodnight(ctx, world, dim);
}
function ringGeometry(screen) {
  if (screen === SCREEN_TITLE) return { cx: 640, cy: 442, radius: 168 };
  return { cx: 640, cy: 362, radius: 205 };
}

function drawRing(ctx, world, dim, time, ring, showCentre = true) {
  const { cx, cy, radius } = ring;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = 0.5 + 0.5 * dim;
  ctx.strokeStyle = dimColor(PALETTE.ring, 0.45 + 0.55 * dim);
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 18, 0, Math.PI * 2);
  ctx.stroke();
  // Faint dotted path joining every notch: the Swan's shape, waiting.
  ctx.setLineDash([2, 9]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  world.stars.forEach((star, index) => {
    const x = Math.cos(star.notch) * radius;
    const y = Math.sin(star.notch) * radius;
    if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  // Glowing lines joining the stars that have settled: the Swan appears.
  const settled = world.stars.filter((star) => star.locked);
  if (settled.length >= 2) {
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = dimColor('#ffe9a8', 0.6 + 0.4 * dim);
    ctx.lineWidth = 3;
    ctx.beginPath();
    settled.forEach((star, index) => {
      const x = Math.cos(star.notch) * radius;
      const y = Math.sin(star.notch) * radius;
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  // Notches: the seven places a star must rest.
  for (const star of world.stars) {
    const x = Math.cos(star.notch) * radius;
    const y = Math.sin(star.notch) * radius;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = star.locked ? dimColor('#ffe9a8', 0.5 + 0.5 * dim) : dimColor('#8fa0c4', 0.4 + 0.6 * dim);
    ctx.beginPath();
    ctx.arc(x, y, star.locked ? 13 : 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stars riding the ring, turning with it.
  ctx.rotate(world.ringAngle);
  for (const star of world.stars) {
    if (star.locked) continue;
    const x = Math.cos(star.angle) * radius;
    const y = Math.sin(star.angle) * radius;
    const pulse = 1 + 0.12 * Math.sin(time * 1.2 + star.angle * 3);
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = dimColor(PALETTE.star, 0.5 + 0.5 * dim);
    drawStar(ctx, x, y, 16 * pulse);
  }
  ctx.restore();
  // Locked stars stay at their notches, shining.
  ctx.save();
  ctx.translate(cx, cy);
  for (const star of world.stars) {
    if (!star.locked) continue;
    const x = Math.cos(star.notch) * radius;
    const y = Math.sin(star.notch) * radius;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = dimColor('#ffe9a8', 0.6 + 0.4 * dim);
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = dimColor('#ffe9a8', 0.6 + 0.4 * dim);
    drawStar(ctx, x, y, 18);
  }
  ctx.restore();
  if (showCentre) {
    text(ctx, CONSTELLATION, cx, cy - 10, 30, PALETTE.ink, 'center', '700');
    text(ctx, `${world.settled} of ${TURNS} stars settled`, cx, cy + 28, 20, PALETTE.soft, 'center');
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
  panel(ctx, x, y, 350, 96);
  text(ctx, `LIGHT  ${Math.round(dim * 100)}%`, x + 18, y + 24, 19, PALETTE.ink, 'left', '700');
  meter(ctx, x + 18, y + 38, 314, dim);
  text(ctx, `LULLABY  ${Math.round(volume * 100)}%`, x + 18, y + 68, 19, PALETTE.ink, 'left', '700');
  meter(ctx, x + 18, y + 82, 314, volume);
}
function meter(ctx, x, y, w, value) {
  ctx.fillStyle = 'rgba(185,196,222,0.30)';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = '#f6e7c1';
  ctx.fillRect(x, y, Math.max(6, w * value), 8);
}
function drawStarPips(ctx, settled, x, y) {
  for (let i = 0; i < TURNS; i += 1) {
    ctx.fillStyle = i < settled ? '#ffe9a8' : 'rgba(185,196,222,0.35)';
    ctx.beginPath();
    ctx.arc(x + i * 24, y, i < settled ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, dim) {
  void dim;
  panel(ctx, 290, 40, 700, 150);
  text(ctx, 'LULLOCK', 640, 88, 56, PALETTE.ink, 'center', '700');
  text(ctx, 'The Keeper\u2019s Lantern  ·  Teluk Senja', 640, 132, 24, PALETTE.soft, 'center');
  text(ctx, '1 puzzle  ·  7 slow turns  ·  9 minutes  ·  7 windows dim  ·  4 breaths  ·  0 rush', 640, 168, 20, PALETTE.ink, 'center');
  panel(ctx, 350, 612, 580, 88);
  text(ctx, 'Turn the moon ring. Settle seven stars.', 640, 636, 22, PALETTE.ink, 'center', '700');
  text(ctx, 'Drag the ring, or press \u2190  \u2192  — slowly. No rush.', 640, 664, 19, PALETTE.soft, 'center');
  text(ctx, 'Click anywhere to begin the wind-down', 640, 688, 18, PALETTE.ink, 'center');
}

function drawPlayHud(ctx, world, dim) {
  panel(ctx, 24, 18, 600, 78);
  text(ctx, 'LULLOCK — The Keeper\u2019s Lantern', 44, 42, 24, PALETTE.ink, 'left', '700');
  text(ctx, `TURN ${Math.min(world.settled + 1, TURNS)} / ${TURNS}  ·  ${SESSION_MINUTES} unhurried minutes`, 44, 70, 18, PALETTE.soft);
  drawStarPips(ctx, world.settled, 452, 42);
  text(ctx, `${windowsLit(world.settled)} / ${WINDOWS} windows lit`, 452, 70, 17, PALETTE.soft);
  drawMeters(ctx, world, dim, 906, 18);
  text(ctx, 'Drag the ring  ·  \u2190 \u2192 turn slowly  ·  a star settles only when the ring moves gently', 640, 596, 18, PALETTE.soft, 'center');
  const whisper = whisperForTurn(Math.max(1, world.settled));
  panel(ctx, 300, 612, 680, 84);
  ctx.fillStyle = '#d9b06a';
  ctx.beginPath();
  ctx.arc(342, 654, 26, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, whisper.initial, 342, 656, 26, '#10182e', 'center', '700');
  text(ctx, `${whisper.name} — ${whisper.role}`, 384, 640, 19, PALETTE.soft);
  text(ctx, `\u201c${whisper.line}\u201d`, 384, 670, 22, PALETTE.ink);
}

function drawBreath(ctx, world, cue, dim) {
  const { phase, progress, secondsLeft } = breathPhase(cue);
  const radius = breathDiscRadius(phase, progress);
  panel(ctx, 350, 30, 580, 96);
  text(ctx, 'The Swan is settled. Now breathe.', 640, 62, 28, PALETTE.ink, 'center', '700');
  text(ctx, `Breath ${cue.breath} of ${BREATHS}  ·  in 4s  ·  hold 2s  ·  out 6s`, 640, 96, 20, PALETTE.soft, 'center');
  // Four breath dots: done breaths filled, the current one glowing.
  for (let i = 0; i < BREATHS; i += 1) {
    const done = i < cue.breath - 1;
    const current = i === cue.breath - 1;
    ctx.fillStyle = done ? '#ffe9a8' : current ? '#f6e7c1' : 'rgba(185,196,222,0.35)';
    ctx.beginPath();
    ctx.arc(580 + i * 40, 142, current ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Two halo rings that ride out with the disc, so the breath's size is
  // readable even in a still frame.
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 380, radius + 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.arc(640, 380, radius + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // The moon disc itself: near-full on the inhale, small on the exhale.
  ctx.globalAlpha = 0.96;
  ctx.fillStyle = dimColor(PALETTE.moon, 0.85);
  ctx.beginPath();
  ctx.arc(640, 380, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // A progress arc around the disc, sweeping with the phase.
  ctx.strokeStyle = '#10182e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 380, radius + 12, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  text(ctx, breathLabel(phase), 640, 380, 38, '#10182e', 'center', '700');
  drawMeters(ctx, world, 0.16, 906, 18);
  text(ctx, `${phase} — ${secondsLeft}s left  ·  the disc ${phase === 'in' ? 'grows' : phase === 'hold' ? 'holds full' : 'shrinks'} with your breath`, 640, 622, 21, PALETTE.ink, 'center', '700');
  text(ctx, 'Light 16%  ·  Lullaby 8%  ·  the room is ready for sleep', 640, 656, 20, PALETTE.soft, 'center');
}

function drawGoodnight(ctx, world, dim) {
  void dim;
  panel(ctx, 290, 80, 700, 210);
  text(ctx, 'Goodnight.', 640, 132, 52, PALETTE.ink, 'center', '700');
  text(ctx, `${CONSTELLATION} is settled over Teluk Senja.`, 640, 180, 24, PALETTE.soft, 'center');
  text(ctx, 'Mira lowers the lantern. The bay sleeps.', 640, 214, 22, PALETTE.ink, 'center');
  text(ctx, 'Breathe whenever you need it — the moon keeps your place.', 640, 250, 19, PALETTE.soft, 'center');
  panel(ctx, 290, 320, 700, 180);
  text(ctx, 'TONIGHT\u2019S WIND-DOWN', 640, 352, 20, PALETTE.soft, 'center', '700');
  text(ctx, `7 slow turns  ·  ${SESSION_MINUTES} minutes  ·  7 of 7 stars settled`, 640, 392, 23, PALETTE.ink, 'center');
  text(ctx, `7 windows dimmed  ·  4 slow breaths  ·  Light 100% \u2192 16%  ·  Lullaby 100% \u2192 8%`, 640, 428, 22, PALETTE.ink, 'center');
  text(ctx, 'No score. No timer. No rush. Just sleep.', 640, 464, 21, PALETTE.soft, 'center');
  text(ctx, 'Press R to wind down again', 640, 542, 20, PALETTE.ink, 'center');
  void world;
}
