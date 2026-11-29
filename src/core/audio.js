/**
 * Optional procedural Web Audio soundscape (muted by default).
 * Synthesizes soft steppe wind + distant industrial hum + subtle crystalline chimes
 * with zero external audio files.
 */
export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.windFilter = null;
  }

  toggle() {
    if (!this.enabled) {
      this._start();
      this.enabled = true;
    } else {
      this._stop();
      this.enabled = false;
    }
    return this.enabled;
  }

  _start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      // Filtered noise buffer for windswept plain ambience
      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.025 * white) / 1.025;
        lastOut = data[i];
        data[i] *= 2.4;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 260;
      this.windFilter.Q.value = 1.4;

      const windGain = this.ctx.createGain();
      windGain.gain.value = 0.14;

      noise.connect(this.windFilter);
      this.windFilter.connect(windGain);
      windGain.connect(this.masterGain);
      noise.start();

      // Subtle low megastructure drone (55 Hz + 82.4 Hz fifth)
      [55, 82.41].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = this.ctx.createGain();
        g.gain.value = idx === 0 ? 0.032 : 0.015;
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start();
      });
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.75, now, 0.45);
  }

  _stop() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
  }

  update(time) {
    if (!this.enabled || !this.windFilter || !this.ctx) return;
    const targetFreq = 220 + Math.sin(time * 0.23) * 85 + Math.sin(time * 0.57) * 35;
    this.windFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.15);
  }

  playTone(freq = 440, duration = 0.28, volume = 0.05) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }
}
