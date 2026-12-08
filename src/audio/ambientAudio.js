// Pure Web Audio API procedural courtyard soundscape (Feskia water + gentle breeze/birds/night crickets)
class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.running = false;
    this.chirpTimer = null;
    this.mode = 'day'; // 'day' | 'night'
  }

  start(mode = 'day') {
    if (this.running) {
      this.setMode(mode);
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.28, this.ctx.currentTime + 1.0);
    this.masterGain.connect(this.ctx.destination);

    // 1. Soft Feskia Fountain Water / Courtyard Breeze (filtered pink-ish noise)
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.35;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;

    const waterGain = this.ctx.createGain();
    waterGain.gain.value = 0.32;

    noise.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(this.masterGain);
    noise.start();

    this.running = true;
    this.mode = mode;
    this._scheduleNatureSound();
  }

  setMode(mode) {
    this.mode = mode;
  }

  _scheduleNatureSound() {
    if (!this.running || !this.ctx) return;
    const delay = this.mode === 'night' ? 1400 + Math.random() * 2200 : 1800 + Math.random() * 3400;
    this.chirpTimer = setTimeout(() => {
      if (!this.running || !this.ctx) return;
      if (this.mode === 'night') {
        this._playCricket();
      } else {
        this._playBirdChirp();
      }
      this._scheduleNatureSound();
    }, delay);
  }

  _playBirdChirp() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const base = 2400 + Math.random() * 1100;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.16);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  _playCricket() {
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4150, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.022, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  stop() {
    this.running = false;
    if (this.chirpTimer) clearTimeout(this.chirpTimer);
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const ambientSound = new AmbientSoundEngine();
