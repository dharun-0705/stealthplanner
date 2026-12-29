import { CONFIG } from "../core/Config.js";
import { GridMap } from "./GridMap.js";
import { Player } from "./Player.js";
import { Guard } from "./Guard.js";

/**
 * Holds active level state, entities, planner mode, and waypoints.
 */
export class GameState {
  constructor() {
    this.mode = CONFIG.MODES.PLAN;
    this.selectedTool = CONFIG.TOOLS.WAYPOINT;
    this.gridMap = new GridMap();
    this.player = null;
    this.guards = [];
    this.waypoints = [];
    this.levelData = null;
  }

  /**
   * Initialize or reset the game state from a level definition.
   * @param {any} levelData
   */
  loadLevel(levelData) {
    this.levelData = levelData;
    this.mode = CONFIG.MODES.PLAN;
    this.waypoints = [];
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
   */
  update(dt) {
    if (this.mode !== CONFIG.MODES.EXECUTE) return;

    if (this.player) {
      this.player.followWaypoints(dt, this.waypoints);
    }

    for (const guard of this.guards) {
      guard.update(dt, this.player);
    }
  }
}
