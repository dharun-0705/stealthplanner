import { AssetLoader } from "./core/AssetLoader.js";
import { AudioManager } from "./core/AudioManager.js";
import { CONFIG } from "./core/Config.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { Renderer } from "./core/Renderer.js";
import { StorageManager } from "./core/StorageManager.js";
import { GameState } from "./game/GameState.js";
import { LEVELS } from "./game/LevelRegistry.js";
import { HUD } from "./ui/HUD.js";
import { MenuBackdrop } from "./ui/MenuBackdrop.js";

async function loadAllLevels(assets) {
  const loaded = new Map();
  for (const lvl of LEVELS) {
    try {
      const data = await assets.loadJSON(lvl.id, lvl.url);
      loaded.set(lvl.id, data);
    } catch {
      loaded.set(lvl.id, lvl.fallback);
    }
  }
  return loaded;
}

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Missing #game-canvas element.");
  }

  const menuCanvas = document.getElementById("menu-bg-canvas");
  const menuBackdrop =
    menuCanvas instanceof HTMLCanvasElement ? new MenuBackdrop(menuCanvas) : null;

  const savedSettings = StorageManager.loadSettings();
  const audio = new AudioManager(savedSettings.volume);
  const assets = new AssetLoader();
  const levelMap = await loadAllLevels(assets);
  let hud = null;

  const state = new GameState((outcome) => {
    hud?.showOutcome(outcome);
  });
  state.settings = savedSettings;

  const selectLevel = (levelId) => {
    const data = levelMap.get(levelId) || LEVELS[0].fallback;
    state.loadLevel(data);
    hud?.setSectorTitle(data.name);
    hud?.sync();
  };

  const renderer = new Renderer(canvas);
  const input = new InputManager(canvas);
  hud = new HUD(state, menuBackdrop, audio, selectLevel, () => hud.sync());

  selectLevel(LEVELS[0].id);
  hud.hideLoading();
  hud.showMainMenu();

  input.on("tileHover", (tile) => {
    hud.setHoverCoords(tile);
  });

  input.on("tileClick", (tile) => {
    if (state.mode === CONFIG.MODES.PLAN) {
      audio.playWaypoint();
    }
    state.handleTileClick(tile.col, tile.row);
    hud.sync();
  });

  input.on("keyDown", (code) => {
    if (code === "Space" && !state.outcome) {
      state.mode =
        state.mode === CONFIG.MODES.EXECUTE ? CONFIG.MODES.PAUSED : CONFIG.MODES.EXECUTE;
      if (state.mode === CONFIG.MODES.EXECUTE) {
        audio.playExecute();
      }
      hud.sync();
    } else if (code === "Escape") {
      hud.handleEscape();
    } else if (code === "KeyR") {
      state.reset();
      hud.hidePause();
      hud.hideOutcome();
      hud.sync();
    }
  });

  const loop = new GameLoop(
    (dt) => state.update(dt, input.getMovementVector()),
    () => renderer.render(state, input.hoverTile),
    (fps) => hud.setFps(fps)
  );

  loop.start();
}

bootstrap().catch((err) => {
  console.error("Failed to initialize STEALTH PLANNER:", err);
  const loadingText = document.getElementById("loading-text");
  if (loadingText) {
    loadingText.textContent = `Initialization error: ${err.message}`;
  }
});
