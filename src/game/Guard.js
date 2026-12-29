import { Collision } from "../core/Collision.js";
import { CONFIG } from "../core/Config.js";
import { Entity } from "./Entity.js";

/**
 * Patrol guard entity with a forward vision cone and patrol route.
 */
export class Guard extends Entity {
  /**
   * @param {Array<{ x: number, y: number }>} patrolPoints
   * @param {number} [visionRange=150]
   * @param {number} [visionFov=Math.PI / 3]
   */
  constructor(patrolPoints, visionRange = 150, visionFov = Math.PI / 3) {
    const start = patrolPoints[0] || { x: 0, y: 0 };
    super(start.x, start.y, 13);
    this.patrolPoints = patrolPoints;
    this.patrolIndex = patrolPoints.length > 1 ? 1 : 0;
    this.speed = CONFIG.GUARD_SPEED;
    this.visionRange = visionRange;
    this.visionFov = visionFov;
    this.alerted = false;
  }

  /**
   * @param {number} dt
   * @param {import("./Player.js").Player | null} player
   * @param {import("./GridMap.js").GridMap | null} [gridMap]
   */
  update(dt, player = null, gridMap = null) {
    if (this.patrolPoints.length > 1) {
      const target = this.patrolPoints[this.patrolIndex];
      const reached = this.moveTowards(target.x, target.y, this.speed, dt);
      if (reached) {
        this.patrolIndex = (this.patrolIndex + 1) % this.patrolPoints.length;
      }
    }

    if (!player) {
      this.alerted = false;
      return;
    }

    const bodyContact = Collision.circleVsCircle(this, player);
    this.alerted = bodyContact || this.canSee(player, gridMap);
  }

  /**
   * Distance + field-of-view + wall line-of-sight check against the player.
   * @param {import("./Player.js").Player} player
   * @param {import("./GridMap.js").GridMap | null} [gridMap]
   * @returns {boolean}
   */
  canSee(player, gridMap = null) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.visionRange) return false;

    const angleToPlayer = Math.atan2(dy, dx);
    let diff = angleToPlayer - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    if (Math.abs(diff) > this.visionFov / 2) return false;

    if (gridMap && !Collision.hasLineOfSight(this.x, this.y, player.x, player.y, gridMap)) {
      return false;
    }
    return true;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {boolean} [showVision=true]
   */
  render(ctx, showVision = true) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (showVision) {
      // Vision cone
      ctx.fillStyle = this.alerted
        ? CONFIG.COLORS.GUARD_VISION_ALERT
        : CONFIG.COLORS.GUARD_VISION;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, this.visionRange, -this.visionFov / 2, this.visionFov / 2);
      ctx.closePath();
      ctx.fill();
    }

    // Guard body
    ctx.fillStyle = this.alerted ? CONFIG.COLORS.EXIT_STROKE : CONFIG.COLORS.GUARD;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
