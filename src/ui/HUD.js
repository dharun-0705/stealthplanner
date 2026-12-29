import { CONFIG } from "../core/Config.js";

/**
 * Manages DOM HUD elements, screen overlays, and toolbar controls.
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
    this.modeDotEl = document.getElementById("hud-mode-dot");
    this.coordsEl = document.getElementById("hud-coords");
    this.waypointsEl = document.getElementById("hud-waypoints");
    this.fpsEl = document.getElementById("hud-fps");

    this.loadingOverlay = document.getElementById("loading-overlay");
    this.briefingScreen = document.getElementById("screen-briefing");
    this.pauseScreen = document.getElementById("screen-pause");
    this.outcomeScreen = document.getElementById("screen-outcome");

    this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
    this.executeBtn = document.getElementById("btn-execute");
    this.pauseBtn = document.getElementById("btn-pause");
    this.resetBtn = document.getElementById("btn-reset");
    this.briefingBtn = document.getElementById("btn-briefing");

    this.#bindControls();
    this.sync();
  }

  hideLoading() {
    this.loadingOverlay?.classList.add("is-hidden");
  }

  showBriefing() {
    const guardsEl = document.getElementById("briefing-guards");
    if (guardsEl) {
      guardsEl.textContent = `${this.state.guards.length} PATROLS`;
    }
    this.pauseScreen?.classList.add("is-hidden");
    this.outcomeScreen?.classList.add("is-hidden");
    this.briefingScreen?.classList.remove("is-hidden");
  }

  hideBriefing() {
    this.briefingScreen?.classList.add("is-hidden");
  }

  showPause() {
    this.pauseScreen?.classList.remove("is-hidden");
  }

  hidePause() {
    this.pauseScreen?.classList.add("is-hidden");
  }

  /**
   * Display the Victory or Detected outcome modal.
   * @param {string} outcome
   */
  showOutcome(outcome) {
    const isVictory = outcome === CONFIG.OUTCOMES.VICTORY;
    const badge = document.getElementById("outcome-badge");
    const dot = document.getElementById("outcome-dot");
    const statusLabel = document.getElementById("outcome-status-label");
    const title = document.getElementById("outcome-title");
    const desc = document.getElementById("outcome-desc");
    const waypointsEl = document.getElementById("outcome-waypoints");
    const timeEl = document.getElementById("outcome-time");
    const detectionEl = document.getElementById("outcome-detection");

    if (badge) {
      badge.className = `screen-badge ${isVictory ? "screen-badge--green" : "screen-badge--red"}`;
    }
    if (dot) {
      dot.className = `indicator-dot indicator-dot--pulse ${
        isVictory ? "indicator-dot--green" : "indicator-dot--red"
      }`;
    }
    if (statusLabel) {
      statusLabel.textContent = isVictory ? "EXTRACTION COMPLETE" : "COVER BLOWN";
    }
    if (title) {
      title.textContent = isVictory ? "Mission Accomplished" : "Operative Spotted";
    }
    if (desc) {
      desc.textContent = isVictory
        ? "Operative reached the extraction zone without triggering hostile patrols."
        : "A hostile patrol detected the operative inside its vision cone. Replan your route.";
    }
    if (waypointsEl) waypointsEl.textContent = String(this.state.waypoints.length);
    if (timeEl) timeEl.textContent = `${this.state.elapsedTime.toFixed(1)}s`;
    if (detectionEl) detectionEl.textContent = isVictory ? "0%" : "100%";

    this.outcomeScreen?.classList.remove("is-hidden");
    this.sync();
  }

  hideOutcome() {
    this.outcomeScreen?.classList.add("is-hidden");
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
      this.coordsEl.textContent = "--,--";
    } else {
      this.coordsEl.textContent = `${tile.col},${tile.row}`;
    }
  }

  sync() {
    if (this.modeEl) {
      const isDetected = this.state.outcome === CONFIG.OUTCOMES.DETECTED;
      this.modeEl.textContent = isDetected ? "ALERT" : this.state.mode;
      this.modeEl.className = `value mode-${
        isDetected ? "alert" : this.state.mode.toLowerCase()
      }`;
    }
    if (this.modeDotEl) {
      if (this.state.outcome === CONFIG.OUTCOMES.DETECTED) {
        this.modeDotEl.className = "indicator-dot indicator-dot--red indicator-dot--pulse";
      } else if (this.state.mode === CONFIG.MODES.EXECUTE) {
        this.modeDotEl.className = "indicator-dot indicator-dot--green indicator-dot--pulse";
      } else {
        this.modeDotEl.className = "indicator-dot indicator-dot--blue indicator-dot--pulse";
      }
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
          b.classList.toggle("is-active", b === btn);
        }
      });
    }

    this.executeBtn?.addEventListener("click", () => {
      if (this.state.outcome) return;
      this.state.mode = CONFIG.MODES.EXECUTE;
      this.hidePause();
      this.sync();
      this.onStateChange();
    });

    this.pauseBtn?.addEventListener("click", () => {
      this.togglePauseMenu();
    });

    this.resetBtn?.addEventListener("click", () => {
      this.#resetSector();
    });

    this.briefingBtn?.addEventListener("click", () => {
      this.state.mode = CONFIG.MODES.PAUSED;
      this.sync();
      this.showBriefing();
    });

    document.getElementById("btn-deploy")?.addEventListener("click", () => {
      this.hideBriefing();
      if (this.state.mode === CONFIG.MODES.PAUSED && !this.state.outcome) {
        this.state.mode = CONFIG.MODES.PLAN;
      }
      this.sync();
    });

    document.getElementById("btn-pause-resume")?.addEventListener("click", () => {
      this.hidePause();
      this.state.mode = this.state.waypoints.length > 0 ? CONFIG.MODES.EXECUTE : CONFIG.MODES.PLAN;
      this.sync();
    });

    document.getElementById("btn-pause-reset")?.addEventListener("click", () => {
      this.hidePause();
      this.#resetSector();
    });

    document.getElementById("btn-pause-briefing")?.addEventListener("click", () => {
      this.showBriefing();
    });

    document.getElementById("btn-outcome-retry")?.addEventListener("click", () => {
      this.hideOutcome();
      this.#resetSector();
    });

    document.getElementById("btn-outcome-briefing")?.addEventListener("click", () => {
      this.#resetSector();
      this.showBriefing();
    });
  }

  togglePauseMenu() {
    if (!this.briefingScreen?.classList.contains("is-hidden")) return;
    if (!this.outcomeScreen?.classList.contains("is-hidden")) return;

    const isPauseOpen = !this.pauseScreen?.classList.contains("is-hidden");
    if (isPauseOpen) {
      this.hidePause();
      this.state.mode = CONFIG.MODES.EXECUTE;
    } else {
      this.state.mode = CONFIG.MODES.PAUSED;
      this.showPause();
    }
    this.sync();
  }

  #resetSector() {
    this.state.reset();
    this.hidePause();
    this.hideOutcome();
    this.sync();
    this.onStateChange();
  }
}
