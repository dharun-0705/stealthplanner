import { CONFIG } from "./Config.js";

/**
 * Collision detection and resolution utilities for sprites, tiles, and sightlines.
 */
export class Collision {
  /**
   * Circle-vs-circle overlap test for sprite body collisions.
   * @param {{ x: number, y: number, radius: number }} a
   * @param {{ x: number, y: number, radius: number }} b
   * @returns {boolean}
   */
  static circleVsCircle(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const minDist = a.radius + b.radius;
    return dx * dx + dy * dy <= minDist * minDist;
  }

  /**
   * Circle-vs-AABB overlap test and minimum push-out vector.
   * @param {{ x: number, y: number, radius: number }} circle
   * @param {{ x: number, y: number, w: number, h: number }} rect
   * @returns {{ hit: boolean, pushX: number, pushY: number }}
   */
  static circleVsAABB(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));

    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.radius * circle.radius) {
      return { hit: false, pushX: 0, pushY: 0 };
    }

    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      return { hit: true, pushX: 0, pushY: -circle.radius };
    }

    const overlap = circle.radius - dist;
    return {
      hit: true,
      pushX: (dx / dist) * overlap,
      pushY: (dy / dist) * overlap,
    };
  }

  /**
   * Resolve circle entity collisions against canvas bounds and solid wall tiles.
   * @param {{ x: number, y: number, radius: number }} entity
   * @param {import("../game/GridMap.js").GridMap} gridMap
   */
  static resolveEntityBoundsAndWalls(entity, gridMap) {
    const r = entity.radius;
    entity.x = Math.max(r, Math.min(CONFIG.CANVAS_WIDTH - r, entity.x));
    entity.y = Math.max(r, Math.min(CONFIG.CANVAS_HEIGHT - r, entity.y));

    const size = CONFIG.TILE_SIZE;
    const minCol = Math.max(0, Math.floor((entity.x - r) / size));
    const maxCol = Math.min(gridMap.cols - 1, Math.floor((entity.x + r) / size));
    const minRow = Math.max(0, Math.floor((entity.y - r) / size));
    const maxRow = Math.min(gridMap.rows - 1, Math.floor((entity.y + r) / size));

    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        if (!gridMap.isWall(col, row)) continue;
        const rect = { x: col * size, y: row * size, w: size, h: size };
        const res = Collision.circleVsAABB(entity, rect);
        if (res.hit) {
          entity.x += res.pushX;
          entity.y += res.pushY;
        }
      }
    }
  }

  /**
   * Check whether a line of sight between two points is unobstructed by wall tiles.
   * Uses a fast grid-stepped raycast across wall tiles.
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @param {import("../game/GridMap.js").GridMap} gridMap
   * @returns {boolean}
   */
  static hasLineOfSight(x1, y1, x2, y2, gridMap) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return true;

    const stepSize = CONFIG.TILE_SIZE / 4;
    const steps = Math.ceil(dist / stepSize);
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const sx = x1 + dx * t;
      const sy = y1 + dy * t;
      const col = Math.floor(sx / CONFIG.TILE_SIZE);
      const row = Math.floor(sy / CONFIG.TILE_SIZE);
      if (gridMap.isWall(col, row)) {
        return false;
      }
    }
    return true;
  }
}
