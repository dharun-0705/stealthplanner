import { Collision } from "../core/Collision.js";
import { CONFIG } from "../core/Config.js";
import { GridMap } from "./GridMap.js";
import { Player } from "./Player.js";
import { Guard } from "./Guard.js";

/**
 * Holds active level state, entities, planner mode, waypoints, and mission outcome.
 */
export class GameState {
  /**
   * @param {(outcome: string) => void} [onOutcome]
   */
  constructor(onOutcome = null) {
    this.mode = CONFIG.MODES.PLAN;
    this.selectedTool = CONFIG.TOOLS.WAYPOINT;
    this.gridMap = new GridMap();
    this.player = null;
    this.guards = [];
    this.waypoints = [];
    this.levelData = null;
    this.elapsedTime = 0;
    this.outcome = null;
    this.onOutcome = onOutcome;
    this.settings = {
      showGrid: true,
      showVisionCones: true,
      simSpeed: 1,
    };
  }

  /**
   * Initialize or reset the game state from a level definition.
   * @param {any} levelData
   */
  loadLevel(levelData) {
    this.levelData = levelData;
    this.mode = CONFIG.MODES.PLAN;
    this.waypoints = [];
    this.elapsedTime = 0;
    this.outcome = null;
    this.gridMap.loadFromLevel(levelData);

    const spawn = levelData.playerSpawn || { col: 1, row: 10 };
    const spawnPos = GridMap.tileToCenter(spawn.col, spawn.row);
    this.player = new Player(spawnPos.x, spawnPos.y);

    this.guards = (levelData.guards || []).map((g) => {
      const route = (g.patrol || []).map(([col, row]) => GridMap.tileToCenter(col, row));
      return new Guard(route, g.visionRange, g.visionFov);
    });
  }

  reset() {
    if (this.levelData) {
      this.loadLevel(this.levelData);
    }
  }

  /**
   * Handle a tile click based on the active tool while in PLAN mode.
   * @param {number} col
   * @param {number} row
   */
  handleTileClick(col, row) {
    if (this.mode !== CONFIG.MODES.PLAN) return;

    if (this.selectedTool === CONFIG.TOOLS.WAYPOINT) {
      if (this.gridMap.isWall(col, row)) return;
      this.waypoints.push(GridMap.tileToCenter(col, row));
    } else if (this.selectedTool === CONFIG.TOOLS.WALL) {
      this.gridMap.toggleWall(col, row);
    } else if (this.selectedTool === CONFIG.TOOLS.ERASE) {
      this.waypoints = [];
    }
  }

  /**
   * Update simulation entities when in EXECUTE mode.
   * @param {number} dt
   * @param {{ x: number, y: number }} [moveVector]
   */
  update(dt, moveVector = { x: 0, y: 0 }) {
    if (this.mode !== CONFIG.MODES.EXECUTE || this.outcome) return;

    const scaledDt = dt * (this.settings.simSpeed || 1);
    this.elapsedTime += scaledDt;

    if (this.player) {
      if (moveVector.x !== 0 || moveVector.y !== 0) {
        this.player.moveByVector(moveVector.x, moveVector.y, scaledDt);
      } else {
        this.player.followWaypoints(scaledDt, this.waypoints);
      }
      Collision.resolveEntityBoundsAndWalls(this.player, this.gridMap);
    }

    let spotted = false;
    for (const guard of this.guards) {
      guard.update(scaledDt, this.player, this.gridMap);
      if (guard.alerted) {
        spotted = true;
      }
    }

    if (spotted) {
      this.#finishMission(CONFIG.OUTCOMES.DETECTED);
      return;
    }

    if (this.player && this.#isPlayerAtExit()) {
      this.#finishMission(CONFIG.OUTCOMES.VICTORY);
    }
  }

  #isPlayerAtExit() {
    const exitCenter = GridMap.tileToCenter(
      this.gridMap.exitTile.col,
      this.gridMap.exitTile.row
    );
    const dist = Math.hypot(this.player.x - exitCenter.x, this.player.y - exitCenter.y);
    return dist < CONFIG.TILE_SIZE * 0.4;
  }

  /**
   * @param {string} outcome
   */
  #finishMission(outcome) {
    this.outcome = outcome;
    this.mode = CONFIG.MODES.PAUSED;
    if (this.onOutcome) {
      this.onOutcome(outcome);
    }
  }
}
