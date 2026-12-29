import { CONFIG } from "./Config.js";

/**
 * Manages HTML5 2D Canvas setup, HiDPI scaling, and scene rendering.
 */
export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.resize();
    window.addEventListener("resize", () => this.resize());

    if (typeof ResizeObserver !== "undefined" && canvas.parentElement?.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas.parentElement.parentElement);
    }
  }

  /**
   * Configure logical canvas dimensions, responsive CSS fit, and HiDPI backing store.
   */
  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = CONFIG.CANVAS_WIDTH * this.dpr;
    this.canvas.height = CONFIG.CANVAS_HEIGHT * this.dpr;

    const stage = this.canvas.parentElement?.parentElement;
    if (stage) {
      const style = getComputedStyle(stage);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 16;
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + 16;
      const availW = Math.max(240, stage.clientWidth - padX);
      const availH = Math.max(180, stage.clientHeight - padY);
      const scale = Math.min(availW / CONFIG.CANVAS_WIDTH, availH / CONFIG.CANVAS_HEIGHT, 1.25);

      this.canvas.style.width = `${Math.floor(CONFIG.CANVAS_WIDTH * scale)}px`;
      this.canvas.style.height = `${Math.floor(CONFIG.CANVAS_HEIGHT * scale)}px`;
    } else {
      this.canvas.style.aspectRatio = `${CONFIG.CANVAS_WIDTH} / ${CONFIG.CANVAS_HEIGHT}`;
    }

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Render a complete frame from the current GameState and hover tile.
   * @param {import("../game/GameState.js").GameState} state
   * @param {{ col: number, row: number }} hoverTile
   */
  render(state, hoverTile) {
    const ctx = this.ctx;

    ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    state.gridMap.render(ctx, state.settings.showGrid);
    this.#renderHoverHighlight(ctx, hoverTile);
    this.#renderWaypoints(ctx, state.player, state.waypoints);

    for (const guard of state.guards) {
      guard.render(ctx, state.settings.showVisionCones);
    }

    if (state.player) {
      state.player.render(ctx);
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ col: number, row: number }} hoverTile
   */
  #renderHoverHighlight(ctx, hoverTile) {
    if (
      hoverTile.col < 0 ||
      hoverTile.col >= CONFIG.GRID_COLS ||
      hoverTile.row < 0 ||
      hoverTile.row >= CONFIG.GRID_ROWS
    ) {
      return;
    }

    ctx.fillStyle = CONFIG.COLORS.HOVER_TILE;
    ctx.fillRect(
      hoverTile.col * CONFIG.TILE_SIZE,
      hoverTile.row * CONFIG.TILE_SIZE,
      CONFIG.TILE_SIZE,
      CONFIG.TILE_SIZE
    );
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import("../game/Player.js").Player | null} player
   * @param {Array<{ x: number, y: number }>} waypoints
   */
  #renderWaypoints(ctx, player, waypoints) {
    if (!player || waypoints.length === 0) return;

    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.WAYPOINT_PATH;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);

    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    for (const wp of waypoints) {
      ctx.lineTo(wp.x, wp.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < waypoints.length; i += 1) {
      const wp = waypoints[i];
      ctx.fillStyle = CONFIG.COLORS.WAYPOINT;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e6edf7";
      ctx.font = "11px monospace";
      ctx.fillText(String(i + 1), wp.x + 8, wp.y - 6);
    }

    ctx.restore();
  }
}
