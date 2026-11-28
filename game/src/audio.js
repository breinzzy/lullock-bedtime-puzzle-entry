// LullabyAudio: a soft generated lullaby, no audio files, no network.
// Two slow sine voices and a low hum; a chime when a star settles.
// quietingTo() fades the master gain smoothly — never a sudden drop.
import { VOLUME_START } from './config.js';

export class LullabyAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.volume = VOLUME_START;
    this.started = false;
  }
  start() {
    if (this.started) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.volume * 0.16;
      this.master.connect(this.context.destination);
      this.startPad();
      this.started = true;
    } catch {
      this.context = null;
    }
  }
  startPad() {
    const ctx = this.context;
    const notes = [261.63, 329.63, 392.0, 523.25]; // C, E, G, C — a slow lullaby chord
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = index === 3 ? 0.05 : 0.09;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + index * 0.02;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start();
      lfo.start();
    });
  }
  // Fade to a new volume over two slow seconds.
  quietTo(target) {
    this.volume = target;
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(Math.max(0.001, target * 0.16), now + 2);
  }
  // One soft chime when a star settles, quieter as the night deepens.
  chime() {
    if (!this.context || !this.master) return;
    const ctx = this.context;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 783.99;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.12 * Math.max(0.2, this.volume), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 2);
  }
}
