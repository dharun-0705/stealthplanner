/**
 * Fixed-cap requestAnimationFrame game loop with delta-time and FPS tracking.
 */
export class GameLoop {
  /**
   * @param {(dt: number) => void} onUpdate
   * @param {() => void} onRender
   * @param {(fps: number) => void} [onFpsUpdate]
   */
  constructor(onUpdate, onRender, onFpsUpdate = null) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.onFpsUpdate = onFpsUpdate;

    this.rafId = null;
    this.running = false;
    this.lastTime = 0;

    this.frameCount = 0;
    this.fpsTimer = 0;
    this.currentFps = 60;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.#tick(ts));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * @param {number} timestamp
   */
  #tick(timestamp) {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // Clamp delta time to avoid huge jumps when tab is backgrounded
    const dt = Math.min(rawDt, 0.05);

    this.frameCount += 1;
    this.fpsTimer += rawDt;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
      if (this.onFpsUpdate) {
        this.onFpsUpdate(this.currentFps);
      }
    }

    this.onUpdate(dt);
    this.onRender();

    this.rafId = requestAnimationFrame((ts) => this.#tick(ts));
  }
}
