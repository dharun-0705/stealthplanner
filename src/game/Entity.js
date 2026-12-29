/**
 * Base class for all positioned, updatable, and renderable game entities.
 */
export class Entity {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} [radius=14]
   */
  constructor(x, y, radius = 14) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
  }

  /**
   * Move towards a target point at a given speed.
   * @param {number} targetX
   * @param {number} targetY
   * @param {number} speed
   * @param {number} dt
   * @returns {boolean} True when target is reached
   */
  moveTowards(targetX, targetY, speed, dt) {
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 2) {
      this.x = targetX;
      this.y = targetY;
      return true;
    }

    this.angle = Math.atan2(dy, dx);
    const step = Math.min(speed * dt, dist);
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
    return false;
  }

  /**
   * @param {number} _dt
   */
  update(_dt) {}

  /**
   * @param {CanvasRenderingContext2D} _ctx
   */
  render(_ctx) {}
}
