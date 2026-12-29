import { CONFIG } from "../core/Config.js";

/**
 * Tile-based tactical map with walls/cover and extraction zone.
 */
export class GridMap {
  /**
   * @param {number} [cols=CONFIG.GRID_COLS]
   * @param {number} [rows=CONFIG.GRID_ROWS]
   */
  constructor(cols = CONFIG.GRID_COLS, rows = CONFIG.GRID_ROWS) {
    this.cols = cols;
    this.rows = rows;
    this.walls = new Set();
    this.exitTile = { col: cols - 2, row: 1 };
  }

  /**
   * Load wall and exit definitions from level data.
   * @param {{ walls?: Array<[number, number]>, exit?: { col: number, row: number } }} levelData
   */
  loadFromLevel(levelData) {
    this.walls.clear();
    if (Array.isArray(levelData.walls)) {
      for (const [col, row] of levelData.walls) {
        this.walls.add(this.#key(col, row));
      }
    }
    if (levelData.exit) {
      this.exitTile = { col: levelData.exit.col, row: levelData.exit.row };
    }
  }

  /**
   * @param {number} col
   * @param {number} row
   * @returns {boolean}
   */
  isWall(col, row) {
    return this.walls.has(this.#key(col, row));
  }

  /**
   * @param {number} col
   * @param {number} row
   */
  toggleWall(col, row) {
    if (col === this.exitTile.col && row === this.exitTile.row) return;
    const key = this.#key(col, row);
    if (this.walls.has(key)) {
      this.walls.delete(key);
    } else {
      this.walls.add(key);
    }
  }

  /**
   * Convert grid tile coordinates to center pixel coordinates.
   * @param {number} col
   * @param {number} row
   * @returns {{ x: number, y: number }}
   */
  static tileToCenter(col, row) {
    return {
      x: col * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
      y: row * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
    };
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {boolean} [showGrid=true]
   */
  render(ctx, showGrid = true) {
    const size = CONFIG.TILE_SIZE;

    if (showGrid) {
      // Grid lines
      ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= this.cols; c += 1) {
        const x = c * size;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.rows * size);
      }
      for (let r = 0; r <= this.rows; r += 1) {
        const y = r * size;
        ctx.moveTo(0, y);
        ctx.lineTo(this.cols * size, y);
      }
      ctx.stroke();
    }

    // Extraction zone
    const ex = this.exitTile.col * size;
    const ey = this.exitTile.row * size;
    ctx.fillStyle = CONFIG.COLORS.EXIT_FILL;
    ctx.fillRect(ex + 2, ey + 2, size - 4, size - 4);
    ctx.strokeStyle = CONFIG.COLORS.EXIT_STROKE;
    ctx.lineWidth = 2;
    ctx.strokeRect(ex + 2, ey + 2, size - 4, size - 4);

    // Walls / cover blocks
    for (const key of this.walls) {
      const [col, row] = key.split(",").map(Number);
      const wx = col * size;
      const wy = row * size;
      ctx.fillStyle = CONFIG.COLORS.WALL;
      ctx.fillRect(wx + 2, wy + 2, size - 4, size - 4);
      ctx.strokeStyle = CONFIG.COLORS.WALL_BORDER;
      ctx.lineWidth = 1;
      ctx.strokeRect(wx + 2, wy + 2, size - 4, size - 4);
    }
  }

  #key(col, row) {
    return `${col},${row}`;
  }
}
