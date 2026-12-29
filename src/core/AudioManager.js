/**
 * Lightweight Web Audio API synthesizer for tactical UI and mission feedback.
 */
export class AudioManager {
  /**
   * @param {number} [volume=60] Volume from 0 to 100
   */
  constructor(volume = 60) {
    this.volume = volume;
    this.ctx = null;
  }

  /**
   * @param {number} volume 0-100
   */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(100, Number(volume) || 0));
  }

  playClick() {
    this.#tone(520, 0.045, "sine", 0.14);
  }

  playWaypoint() {
    this.#tone(680, 0.06, "triangle", 0.16);
  }

  playExecute() {
    this.#tone(440, 0.07, "sine", 0.18);
    setTimeout(() => this.#tone(660, 0.09, "sine", 0.16), 70);
  }

  playVictory() {
    this.#tone(523.25, 0.09, "sine", 0.18);
    setTimeout(() => this.#tone(659.25, 0.09, "sine", 0.18), 90);
    setTimeout(() => this.#tone(783.99, 0.16, "sine", 0.2), 180);
  }

  playAlert() {
    this.#tone(260, 0.12, "sawtooth", 0.16);
    setTimeout(() => this.#tone(200, 0.18, "sawtooth", 0.18), 120);
  }

  #tone(freq, duration, type, gainPeak) {
    if (this.volume <= 0) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      const level = gainPeak * (this.volume / 100);
      gain.gain.setValueAtTime(level, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio context restrictions
    }
  }
}
