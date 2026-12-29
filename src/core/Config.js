/**
 * Centralized configuration constants for STEALTH PLANNER.
 */
export const CONFIG = Object.freeze({
  GRID_COLS: 20,
  GRID_ROWS: 12,
  TILE_SIZE: 48,
  CANVAS_WIDTH: 20 * 48,
  CANVAS_HEIGHT: 12 * 48,

  COLORS: {
    BACKGROUND: "#0e1420",
    GRID_LINE: "rgba(148, 163, 184, 0.12)",
    HOVER_TILE: "rgba(34, 211, 238, 0.18)",
    WALL: "#334155",
    WALL_BORDER: "#475569",
    EXIT_FILL: "rgba(245, 158, 11, 0.22)",
    EXIT_STROKE: "#f59e0b",
    WAYPOINT: "#22d3ee",
    WAYPOINT_PATH: "rgba(34, 211, 238, 0.55)",
    PLAYER: "#10b981",
    GUARD: "#ef4444",
    GUARD_VISION: "rgba(239, 68, 68, 0.18)",
    GUARD_VISION_ALERT: "rgba(245, 158, 11, 0.3)",
  },

  MODES: {
    PLAN: "PLAN",
    EXECUTE: "EXECUTE",
    PAUSED: "PAUSED",
  },

  TOOLS: {
    WAYPOINT: "waypoint",
    WALL: "wall",
    ERASE: "erase",
  },

  PLAYER_SPEED: 150, // pixels per second
  GUARD_SPEED: 85,   // pixels per second
});
