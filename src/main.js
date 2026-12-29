import { AssetLoader } from "./core/AssetLoader.js";
import { CONFIG } from "./core/Config.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { Renderer } from "./core/Renderer.js";
import { GameState } from "./game/GameState.js";
import { HUD } from "./ui/HUD.js";

const DEFAULT_LEVEL = {
  name: "Sector 01 - Courtyard",
  playerSpawn: { col: 1, row: 10 },
  exit: { col: 18, row: 1 },
  walls: [
    [4, 8], [4, 9], [4, 10],
    [8, 3], [8, 4], [8, 5], [9, 5],
    [13, 6], [13, 7], [13, 8], [14, 6],
  ],
  guards: [
    { patrol: [[6, 2], [11, 2], [11, 7], [6, 7]], visionRange: 150 },
    { patrol: [[15, 9], [15, 3], [17, 3], [17, 9]], visionRange: 140 },
  ],
};

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Missing #game-canvas element.");
  }

  const assets = new AssetLoader();
  let hud = null;

  const state = new GameState((outcome) => {
    hud?.showOutcome(outcome);
  });

  const renderer = new Renderer(canvas);
  const input = new InputManager(canvas);
  hud = new HUD(state, () => hud.sync());

  let levelData = DEFAULT_LEVEL;
  try {
    levelData = await assets.loadJSON("level1", "./assets/data/level1.json");
  } catch (err) {
    console.warn("Using fallback level data:", err.message);
  }

  state.loadLevel(levelData);
  hud.sync();
  hud.hideLoading();
  hud.showBriefing();

  input.on("tileHover", (tile) => {
    hud.setHoverCoords(tile);
  });

  input.on("tileClick", (tile) => {
    state.handleTileClick(tile.col, tile.row);
    hud.sync();
  });

  input.on("keyDown", (code) => {
    if (code === "Space" && !state.outcome) {
      state.mode =
        state.mode === CONFIG.MODES.EXECUTE ? CONFIG.MODES.PAUSED : CONFIG.MODES.EXECUTE;
      hud.sync();
    } else if (code === "Escape") {
      hud.togglePauseMenu();
    } else if (code === "KeyR") {
      state.reset();
      hud.hidePause();
      hud.hideOutcome();
      hud.sync();
    }
  });

  const loop = new GameLoop(
    (dt) => state.update(dt),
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
