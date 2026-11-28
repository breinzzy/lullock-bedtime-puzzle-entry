// LullockInput: drag the ring, or turn it with the arrow keys.
// The ring's speed is capped in config.js, so even a fast flick turns slowly:
// the input can never make the game hurry.
import { MAX_TURN_SPEED } from './config.js';

export class LullockInput {
  constructor(canvas) {
    this.canvas = canvas;
    this.turn = 0; // -1, 0 or 1: which way the player is turning the ring
    this.dragging = false;
    this.lastAngle = 0;
    this.keys = new Set();
    canvas.addEventListener('pointerdown', (event) => this.onDown(event));
    window.addEventListener('pointermove', (event) => this.onMove(event));
    window.addEventListener('pointerup', () => this.onUp());
    window.addEventListener('keydown', (event) => this.onKey(event, true));
    window.addEventListener('keyup', (event) => this.onKey(event, false));
  }
  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height * 0.42;
    return Math.atan2(y, x);
  }
  onDown(event) {
    this.dragging = true;
    this.lastAngle = this.pointerAngle(event);
    this.canvas.setPointerCapture(event.pointerId);
  }
  onMove(event) {
    if (!this.dragging) return;
    const angle = this.pointerAngle(event);
    let delta = angle - this.lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.lastAngle = angle;
    // A drag is a wish, not a speed: clamp it to the same slow cap as the keys.
    this.turn = Math.max(-1, Math.min(1, delta * 8));
    void MAX_TURN_SPEED;
  }
  onUp() {
    this.dragging = false;
    this.turn = 0;
  }
  onKey(event, down) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      if (down) this.keys.add('left'); else this.keys.delete('left');
      event.preventDefault();
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      if (down) this.keys.add('right'); else this.keys.delete('right');
      event.preventDefault();
    }
    if (!this.dragging) {
      this.turn = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    }
  }
  // The turn for this frame, always within the slow cap.
  readTurn() {
    return Math.max(-1, Math.min(1, this.turn));
  }
}
