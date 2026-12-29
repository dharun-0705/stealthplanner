const SETTINGS_KEY = "stealth_planner_settings_v1";
const PROGRESS_KEY = "stealth_planner_progress_v1";

export const DEFAULT_SETTINGS = Object.freeze({
  showGrid: true,
  showVisionCones: true,
  simSpeed: 1,
  volume: 60,
  animationsEnabled: true,
});

/**
 * Persists user preferences and mission completion progress in localStorage.
 */
export class StorageManager {
  /**
   * @returns {typeof DEFAULT_SETTINGS}
   */
  static loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  /**
   * @param {typeof DEFAULT_SETTINGS} settings
   */
  static saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  /**
   * @returns {Set<string>} Set of completed level IDs
   */
  static loadCompletedLevels() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  /**
   * @param {Set<string>} completedSet
   */
  static saveCompletedLevels(completedSet) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(Array.from(completedSet)));
    } catch {
      // Ignore storage errors
    }
  }
}
