import { CONFIG } from "../core/Config.js";
import { LEVELS } from "../game/LevelRegistry.js";

/**
 * Manages DOM HUD elements, cinematic Main Menu, sub-screens, and toolbar controls.
 */
export class HUD {
  /**
   * @param {import("../game/GameState.js").GameState} state
   * @param {import("./MenuBackdrop.js").MenuBackdrop | null} menuBackdrop
   * @param {(levelId: string) => void} onSelectLevel
   * @param {() => void} onStateChange
   */
  constructor(state, menuBackdrop, onSelectLevel, onStateChange) {
    this.state = state;
    this.menuBackdrop = menuBackdrop;
    this.onSelectLevel = onSelectLevel;
    this.onStateChange = onStateChange;
    this.activeLevelId = LEVELS[0].id;

    this.modeEl = document.getElementById("hud-mode");
    this.modeDotEl = document.getElementById("hud-mode-dot");
    this.sectorEl = document.getElementById("hud-sector");
    this.coordsEl = document.getElementById("hud-coords");
    this.waypointsEl = document.getElementById("hud-waypoints");
    this.fpsEl = document.getElementById("hud-fps");

    this.loadingOverlay = document.getElementById("loading-overlay");
    this.mainMenuScreen = document.getElementById("screen-main-menu");
    this.levelsScreen = document.getElementById("screen-levels");
    this.howtoScreen = document.getElementById("screen-howto");
    this.settingsScreen = document.getElementById("screen-settings");
    this.creditsScreen = document.getElementById("screen-credits");
    this.briefingScreen = document.getElementById("screen-briefing");
    this.pauseScreen = document.getElementById("screen-pause");
    this.outcomeScreen = document.getElementById("screen-outcome");

    this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
    this.executeBtn = document.getElementById("btn-execute");
    this.pauseBtn = document.getElementById("btn-pause");
    this.resetBtn = document.getElementById("btn-reset");
    this.briefingBtn = document.getElementById("btn-briefing");

    this.#renderLevelGrid();
    this.#bindControls();
    this.sync();
  }

  hideLoading() {
    this.loadingOverlay?.classList.add("is-hidden");
  }

  showMainMenu() {
    this.#hideAllDialogs();
    this.mainMenuScreen?.classList.remove("is-hidden");
    this.menuBackdrop?.start();
  }

  hideMainMenu() {
    this.mainMenuScreen?.classList.add("is-hidden");
    this.menuBackdrop?.stop();
  }

  showBriefing() {
    this.#hideAllDialogs();
    const titleEl = document.getElementById("briefing-title");
    const guardsEl = document.getElementById("briefing-guards");
    if (titleEl && this.state.levelData?.name) {
      titleEl.textContent = this.state.levelData.name;
    }
    if (guardsEl) {
      guardsEl.textContent = `${this.state.guards.length} PATROLS`;
    }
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

  setSectorTitle(name) {
    if (this.sectorEl && name) {
      this.sectorEl.textContent = name;
    }
  }

  setFps(fps) {
    if (this.fpsEl) {
      this.fpsEl.textContent = String(fps);
    }
  }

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

  togglePauseMenu() {
    if (!this.mainMenuScreen?.classList.contains("is-hidden")) return;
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

  #hideAllDialogs() {
    this.levelsScreen?.classList.add("is-hidden");
    this.howtoScreen?.classList.add("is-hidden");
    this.settingsScreen?.classList.add("is-hidden");
    this.creditsScreen?.classList.add("is-hidden");
    this.briefingScreen?.classList.add("is-hidden");
    this.pauseScreen?.classList.add("is-hidden");
    this.outcomeScreen?.classList.add("is-hidden");
  }

  #renderLevelGrid() {
    const grid = document.getElementById("level-grid");
    if (!grid) return;

    grid.innerHTML = "";
    for (const lvl of LEVELS) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card ${lvl.id === this.activeLevelId ? "is-selected" : ""}`;
      card.dataset.levelId = lvl.id;
      card.innerHTML = `
        <span class="level-code">${lvl.code}</span>
        <span class="level-name">${lvl.name}</span>
        <span class="level-meta">${lvl.difficulty} // ${lvl.fallback.guards.length} PATROLS</span>
      `;
      card.addEventListener("click", () => {
        this.activeLevelId = lvl.id;
        for (const el of grid.querySelectorAll(".level-card")) {
          el.classList.toggle("is-selected", el === card);
        }
        this.onSelectLevel(lvl.id);
        this.hideMainMenu();
        this.showBriefing();
      });
      grid.appendChild(card);
    }
  }

  #bindControls() {
    // Main Menu buttons
    document.getElementById("btn-menu-play")?.addEventListener("click", () => {
      this.hideMainMenu();
      this.showBriefing();
    });

    document.getElementById("btn-menu-levels")?.addEventListener("click", () => {
      this.#hideAllDialogs();
      this.levelsScreen?.classList.remove("is-hidden");
    });

    document.getElementById("btn-menu-howto")?.addEventListener("click", () => {
      this.#hideAllDialogs();
      this.howtoScreen?.classList.remove("is-hidden");
    });

    document.getElementById("btn-menu-settings")?.addEventListener("click", () => {
      this.#hideAllDialogs();
      this.settingsScreen?.classList.remove("is-hidden");
    });

    document.getElementById("btn-menu-credits")?.addEventListener("click", () => {
      this.#hideAllDialogs();
      this.creditsScreen?.classList.remove("is-hidden");
    });

    // Sub-screen back buttons
    document.getElementById("btn-levels-back")?.addEventListener("click", () => {
      this.levelsScreen?.classList.add("is-hidden");
    });
    document.getElementById("btn-howto-back")?.addEventListener("click", () => {
      this.howtoScreen?.classList.add("is-hidden");
    });
    document.getElementById("btn-settings-back")?.addEventListener("click", () => {
      this.settingsScreen?.classList.add("is-hidden");
    });
    document.getElementById("btn-credits-back")?.addEventListener("click", () => {
      this.creditsScreen?.classList.add("is-hidden");
    });

    // Settings controls
    const gridToggle = document.getElementById("setting-grid");
    gridToggle?.addEventListener("click", () => {
      this.state.settings.showGrid = !this.state.settings.showGrid;
      gridToggle.setAttribute("aria-pressed", String(this.state.settings.showGrid));
      gridToggle.textContent = this.state.settings.showGrid ? "ON" : "OFF";
    });

    const visionToggle = document.getElementById("setting-vision");
    visionToggle?.addEventListener("click", () => {
      this.state.settings.showVisionCones = !this.state.settings.showVisionCones;
      visionToggle.setAttribute("aria-pressed", String(this.state.settings.showVisionCones));
      visionToggle.textContent = this.state.settings.showVisionCones ? "ON" : "OFF";
    });

    const speedSelect = document.getElementById("setting-speed");
    speedSelect?.addEventListener("change", (e) => {
      const val = Number(e.target.value);
      if (Number.isFinite(val) && val > 0) {
        this.state.settings.simSpeed = val;
      }
    });

    // In-game tool buttons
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

    document.getElementById("btn-hud-menu")?.addEventListener("click", () => {
      this.#resetSector();
      this.showMainMenu();
    });

    document.getElementById("btn-briefing-menu")?.addEventListener("click", () => {
      this.hideBriefing();
      this.showMainMenu();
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

    document.getElementById("btn-pause-menu")?.addEventListener("click", () => {
      this.#resetSector();
      this.showMainMenu();
    });

    document.getElementById("btn-outcome-retry")?.addEventListener("click", () => {
      this.hideOutcome();
      this.#resetSector();
    });

    document.getElementById("btn-outcome-menu")?.addEventListener("click", () => {
      this.#resetSector();
      this.showMainMenu();
    });
  }

  #resetSector() {
    this.state.reset();
    this.hidePause();
    this.hideOutcome();
    this.sync();
    this.onStateChange();
  }
}
