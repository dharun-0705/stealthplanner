/**
 * Animated top-down tactical facility backdrop for the cinematic Main Menu.
 * Renders architectural blueprint rooms, security camera sweeps, and a stealth operative.
 */
export class MenuBackdrop {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.rafId = null;
    this.running = false;
    this.animated = true;
    this.time = 0;
    this.lastTs = 0;

    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  /**
   * Enable or disable continuous backdrop animation.
   * @param {boolean} enabled
   */
  setAnimated(enabled) {
    this.animated = Boolean(enabled);
    if (!this.animated) {
      this.stop();
      this.#render();
    } else if (!this.running) {
      this.start();
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    if (!this.animated) {
      this.#render();
      return;
    }
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.#tick(ts));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  #tick(ts) {
    if (!this.running) return;
    const dt = Math.min((ts - this.lastTs) / 1000, 0.05);
    this.lastTs = ts;
    this.time += dt;

    this.#render();
    this.rafId = requestAnimationFrame((nextTs) => this.#tick(nextTs));
  }

  #render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Deep charcoal base
    ctx.fillStyle = "#080a0d";
    ctx.fillRect(0, 0, w, h);

    // Tactical blueprint grid
    const grid = 44;
    ctx.strokeStyle = "rgba(74, 128, 184, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Center the facility blueprint on the right/center of the viewport
    const cx = w * 0.58;
    const cy = h * 0.5;
    const scale = Math.min(w / 1100, h / 700, 1.15);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    this.#drawFacilityBlueprint(ctx);
    this.#drawSecuritySweeps(ctx);
    this.#drawStealthOperative(ctx);
    this.#drawRadarSweep(ctx);

    ctx.restore();
  }

  #drawFacilityBlueprint(ctx) {
    // Outer facility perimeter
    ctx.fillStyle = "rgba(16, 32, 51, 0.25)";
    ctx.strokeStyle = "rgba(74, 128, 184, 0.35)";
    ctx.lineWidth = 2;
    ctx.fillRect(-320, -210, 640, 420);
    ctx.strokeRect(-320, -210, 640, 420);

    // Interior rooms & cover pillars
    const walls = [
      [-210, -210, 12, 140],
      [-210, -10, 12, 220],
      [40, -210, 12, 120],
      [40, 20, 12, 190],
      [180, -120, 140, 12],
      [-110, -80, 56, 36],
      [110, 50, 64, 40],
    ];

    ctx.fillStyle = "#181f29";
    ctx.strokeStyle = "#2b5482";
    ctx.lineWidth = 1.5;
    for (const [x, y, rw, rh] of walls) {
      ctx.fillRect(x, y, rw, rh);
      ctx.strokeRect(x, y, rw, rh);
    }

    // Extraction / Vault objective marker
    ctx.fillStyle = "rgba(61, 139, 104, 0.16)";
    ctx.strokeStyle = "rgba(87, 176, 135, 0.55)";
    ctx.fillRect(215, -185, 80, 50);
    ctx.strokeRect(215, -185, 80, 50);

    ctx.fillStyle = "rgba(87, 176, 135, 0.85)";
    ctx.font = "11px monospace";
    ctx.fillText("VAULT-01", 227, -156);
  }

  #drawSecuritySweeps(ctx) {
    const cameras = [
      { x: -198, y: -195, baseAngle: 0.45, range: 210, speed: 0.7 },
      { x: 52, y: -195, baseAngle: 0.9, range: 195, speed: -0.55 },
      { x: 300, y: 190, baseAngle: -2.4, range: 220, speed: 0.6 },
    ];

    for (const cam of cameras) {
      const sweep = cam.baseAngle + Math.sin(this.time * cam.speed) * 0.48;

      // Vision cone
      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.rotate(sweep);
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, cam.range);
      grad.addColorStop(0, "rgba(227, 86, 93, 0.34)");
      grad.addColorStop(1, "rgba(201, 52, 59, 0.02)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, cam.range, -0.32, 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Security node LED
      ctx.fillStyle = "#e3565d";
      ctx.beginPath();
      ctx.arc(cam.x, cam.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  #drawStealthOperative(ctx) {
    // Operative holding cover near (-145, 70) with subtle breathing & stealth ring
    const ox = -145 + Math.sin(this.time * 0.8) * 6;
    const oy = 72 + Math.cos(this.time * 0.6) * 4;
    const pulseRadius = 22 + ((this.time * 18) % 24);
    const pulseAlpha = Math.max(0, 0.45 - ((pulseRadius - 22) / 24) * 0.45);

    ctx.save();
    ctx.translate(ox, oy);

    // Expanding stealth ping
    ctx.strokeStyle = `rgba(87, 176, 135, ${pulseAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, pulseRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Operative body
    ctx.fillStyle = "#57b087";
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    // Tactical visor / heading toward vault
    ctx.rotate(-0.42);
    ctx.fillStyle = "#080a0d";
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-3, -4);
    ctx.lineTo(-3, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Planned dashed route preview
    ctx.save();
    ctx.strokeStyle = "rgba(74, 128, 184, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(-30, 10);
    ctx.lineTo(130, -35);
    ctx.lineTo(245, -155);
    ctx.stroke();
    ctx.restore();
  }

  #drawRadarSweep(ctx) {
    const angle = (this.time * 0.45) % (Math.PI * 2);
    ctx.save();
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, 340, 0);
    grad.addColorStop(0, "rgba(74, 128, 184, 0.14)");
    grad.addColorStop(1, "rgba(74, 128, 184, 0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(340, 0);
    ctx.stroke();
    ctx.restore();
  }
}
