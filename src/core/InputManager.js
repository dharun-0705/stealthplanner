import { CONFIG } from "./Config.js";

/**
 * Handles mouse, pointer, and keyboard input mapped to canvas & grid coordinates.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.hoverTile = { col: -1, row: -1 };
    this.listeners = {
      tileClick: [],
      tileHover: [],
      keyDown: [],
    };

    this.#bindEvents();
  }

  /**
   * Subscribe to input events ('tileClick', 'tileHover', 'keyDown').
   * @param {string} event
   * @param {(payload: any) => void} callback
   */
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  /**
   * @param {string} code
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keys.has(code);
  }

  #bindEvents() {
    this.canvas.addEventListener("mousemove", (e) => {
      const tile = this.#eventToTile(e);
      if (tile.col !== this.hoverTile.col || tile.row !== this.hoverTile.row) {
        this.hoverTile = tile;
        this.#emit("tileHover", tile);
      }
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.hoverTile = { col: -1, row: -1 };
      this.#emit("tileHover", this.hoverTile);
    });

    this.canvas.addEventListener("click", (e) => {
      const tile = this.#eventToTile(e);
      if (tile.col >= 0 && tile.col < CONFIG.GRID_COLS && tile.row >= 0 && tile.row < CONFIG.GRID_ROWS) {
        this.#emit("tileClick", tile);
      }
    });

    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      this.#emit("keyDown", e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
  }

  /**
   * Convert pointer client coordinates to logical grid tile coordinates.
   * @param {MouseEvent} e
   * @returns {{ col: number, row: number }}
   */
  #eventToTile(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
    const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    return {
      col: Math.floor(x / CONFIG.TILE_SIZE),
      row: Math.floor(y / CONFIG.TILE_SIZE),
    };
  }

  #emit(event, payload) {
    for (const cb of this.listeners[event]) {
      cb(payload);
    }
  }
}
