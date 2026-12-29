/**
 * Centralized configuration constants for STEALTH PLANNER.
 * Synced with the Tactical Stealth Design System palette.
 */
export const CONFIG = Object.freeze({
  GRID_COLS: 20,
  GRID_ROWS: 12,
  TILE_SIZE: 48,
  CANVAS_WIDTH: 20 * 48,
  CANVAS_HEIGHT: 12 * 48,

  COLORS: {
    BACKGROUND: "#0e1217",                     // Dark Charcoal 900
    GRID_LINE: "rgba(74, 128, 184, 0.12)",     // Midnight Blue grid
    HOVER_TILE: "rgba(74, 128, 184, 0.22)",    // Midnight Blue hover
    WALL: "#181f29",                           // Dark Charcoal 800
    WALL_BORDER: "#2b5482",                    // Midnight Blue 500
    EXIT_FILL: "rgba(61, 139, 104, 0.24)",     // Muted Green 500
    EXIT_STROKE: "#57b087",                    // Muted Green 400
    WAYPOINT: "#4a80b8",                       // Midnight Blue 400
    WAYPOINT_PATH: "rgba(74, 128, 184, 0.6)",  // Midnight Blue path
    PLAYER: "#57b087",                         // Muted Green 400
    GUARD: "#c9343b",                          // Warning Red 500
    GUARD_VISION: "rgba(201, 52, 59, 0.18)",   // Warning Red cone
    GUARD_VISION_ALERT: "rgba(227, 86, 93, 0.36)",
  },

  MODES: {
    PLAN: "PLAN",
    EXECUTE: "EXECUTE",
    PAUSED: "PAUSED",
  },

  OUTCOMES: {
    VICTORY: "VICTORY",
    DETECTED: "DETECTED",
  },

  TOOLS: {
    WAYPOINT: "waypoint",
    WALL: "wall",
    ERASE: "erase",
  },

  PLAYER_SPEED: 150, // pixels per second
  GUARD_SPEED: 85,   // pixels per second
});
