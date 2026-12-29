import { CONFIG } from "../core/Config.js";

/**
 * Manages DOM HUD elements and binds toolbar controls to GameState.
 */
export class HUD {
  /**
   * @param {import("../game/GameState.js").GameState} state
   * @param {() => void} onStateChange
   */
  constructor(state, onStateChange) {
    this.state = state;
    this.onStateChange = onStateChange;

    this.modeEl = document.getElementById("hud-mode");
    this.coordsEl = document.getElementById("hud-coords");
    this.waypointsEl = document.getElementById("hud-waypoints");
    this.fpsEl = document.getElementById("hud-fps");
    this.loadingOverlay = document.getElementById("loading-overlay");

    this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
    this.executeBtn = document.getElementById("btn-execute");
    this.pauseBtn = document.getElementById("btn-pause");
    this.resetBtn = document.getElementById("btn-reset");

    this.#bindControls();
    this.sync();
  }

  hideLoading() {
    this.loadingOverlay?.classList.add("hidden");
  }

  /**
   * @param {number} fps
   */
  setFps(fps) {
    if (this.fpsEl) {
      this.fpsEl.textContent = String(fps);
    }
  }

  /**
   * @param {{ col: number, row: number }} tile
   */
  setHoverCoords(tile) {
    if (!this.coordsEl) return;
    if (tile.col < 0 || tile.row < 0) {
      this.coordsEl.textContent = "--, --";
    } else {
      this.coordsEl.textContent = `${tile.col}, ${tile.row}`;
    }
  }

  sync() {
    if (this.modeEl) {
      this.modeEl.textContent = this.state.mode;
      this.modeEl.className = `value mode-${this.state.mode.toLowerCase()}`;
    }
    if (this.waypointsEl) {
      this.waypointsEl.textContent = String(this.state.waypoints.length);
    }
  }

  #bindControls() {
    for (const btn of this.toolButtons) {
      btn.addEventListener("click", () => {
        const tool = btn.dataset.tool;
        if (!tool) return;

        if (tool === CONFIG.TOOLS.ERASE) {
          this.state.waypoints = [];
          this.sync();
          return;
        }

        this.state.selectedTool = tool;
        for (const b of this.toolButtons) {
          b.classList.toggle("active", b === btn);
        }
      });
    }

    this.executeBtn?.addEventListener("click", () => {
      this.state.mode = CONFIG.MODES.EXECUTE;
      this.sync();
      this.onStateChange();
    });

    this.pauseBtn?.addEventListener("click", () => {
      if (this.state.mode === CONFIG.MODES.EXECUTE) {
        this.state.mode = CONFIG.MODES.PAUSED;
      } else if (this.state.mode === CONFIG.MODES.PAUSED) {
        this.state.mode = CONFIG.MODES.EXECUTE;
      }
      this.sync();
      this.onStateChange();
    });

    this.resetBtn?.addEventListener("click", () => {
      this.state.reset();
      this.sync();
      this.onStateChange();
    });
  }
}
