import { CONFIG } from "./Config.js";

/**
 * Unified input manager for mouse, touch, and keyboard controls.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.hoverTile = { col: -1, row: -1 };
    this.activeTouchId = null;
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

  /**
   * Return normalized directional movement vector from WASD / Arrow keys.
   * @returns {{ x: number, y: number }}
   */
  getMovementVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;

    const len = Math.hypot(x, y);
    if (len > 0) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  #bindEvents() {
    // Mouse input
    this.canvas.addEventListener("mousemove", (e) => {
      this.#updateHover(this.#clientToTile(e.clientX, e.clientY));
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.#updateHover({ col: -1, row: -1 });
    });

    this.canvas.addEventListener("click", (e) => {
      const tile = this.#clientToTile(e.clientX, e.clientY);
      if (this.#isValidTile(tile)) {
        this.#emit("tileClick", tile);
      }
    });

    // Touch input (tap to place/toggle, drag to preview tile)
    this.canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.changedTouches.length === 0) return;
        e.preventDefault();
        const touch = e.changedTouches[0];
        this.activeTouchId = touch.identifier;
        const tile = this.#clientToTile(touch.clientX, touch.clientY);
        this.#updateHover(tile);
      },
      { passive: false }
    );

    this.canvas.addEventListener(
      "touchmove",
      (e) => {
        if (this.activeTouchId === null) return;
        e.preventDefault();
        const touch = Array.from(e.changedTouches).find(
          (t) => t.identifier === this.activeTouchId
        );
        if (touch) {
          this.#updateHover(this.#clientToTile(touch.clientX, touch.clientY));
        }
      },
      { passive: false }
    );

    this.canvas.addEventListener(
      "touchend",
      (e) => {
        if (this.activeTouchId === null) return;
        e.preventDefault();
        const touch = Array.from(e.changedTouches).find(
          (t) => t.identifier === this.activeTouchId
        );
        if (touch) {
          const tile = this.#clientToTile(touch.clientX, touch.clientY);
          if (this.#isValidTile(tile)) {
            this.#emit("tileClick", tile);
          }
        }
        this.activeTouchId = null;
        this.#updateHover({ col: -1, row: -1 });
      },
      { passive: false }
    );

    this.canvas.addEventListener("touchcancel", () => {
      this.activeTouchId = null;
      this.#updateHover({ col: -1, row: -1 });
    });

    // Keyboard input
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      this.#emit("keyDown", e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
    });
  }

  #updateHover(tile) {
    if (tile.col !== this.hoverTile.col || tile.row !== this.hoverTile.row) {
      this.hoverTile = tile;
      this.#emit("tileHover", tile);
    }
  }

  #isValidTile(tile) {
    return (
      tile.col >= 0 &&
      tile.col < CONFIG.GRID_COLS &&
      tile.row >= 0 &&
      tile.row < CONFIG.GRID_ROWS
    );
  }

  /**
   * Convert viewport client coordinates to logical grid tile coordinates.
   * @param {number} clientX
   * @param {number} clientY
   * @returns {{ col: number, row: number }}
   */
  #clientToTile(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { col: -1, row: -1 };
    }
    const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
    const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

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
