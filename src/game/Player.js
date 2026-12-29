import { CONFIG } from "../core/Config.js";
import { Entity } from "./Entity.js";

/**
 * Stealth operative entity that follows planned waypoints.
 */
export class Player extends Entity {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    super(x, y, 13);
    this.speed = CONFIG.PLAYER_SPEED;
    this.activeWaypointIndex = 0;
  }

  /**
   * Advance along the planned waypoint queue.
   * @param {number} dt
   * @param {Array<{ x: number, y: number }>} waypoints
   */
  followWaypoints(dt, waypoints) {
    if (this.activeWaypointIndex >= waypoints.length) return;

    const target = waypoints[this.activeWaypointIndex];
    const reached = this.moveTowards(target.x, target.y, this.speed, dt);
    if (reached) {
      this.activeWaypointIndex += 1;
    }
  }

  /**
   * Direct directional movement (WASD / Arrow keys).
   * @param {number} dx Normalized X
   * @param {number} dy Normalized Y
   * @param {number} dt
   */
  moveByVector(dx, dy, dt) {
    if (dx === 0 && dy === 0) return;
    this.angle = Math.atan2(dy, dx);
    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Subtle stealth ring
    ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
    ctx.stroke();

    // Operative body
    ctx.fillStyle = CONFIG.COLORS.PLAYER;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Direction indicator
    ctx.fillStyle = "#062e22";
    ctx.beginPath();
    ctx.moveTo(this.radius - 2, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
