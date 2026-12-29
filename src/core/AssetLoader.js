/**
 * Promise-based asset loader for JSON data, images, and audio.
 */
export class AssetLoader {
  constructor() {
    this.cache = new Map();
  }

  /**
   * Load a JSON file from URL and cache it by key.
   * @param {string} key
   * @param {string} url
   * @returns {Promise<any>}
   */
  async loadJSON(key, url) {
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load JSON asset "${key}" from ${url} (${response.status})`);
    }
    const data = await response.json();
    this.cache.set(key, data);
    return data;
  }

  /**
   * Load an Image asset and cache it by key.
   * @param {string} key
   * @param {string} url
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(key, url) {
    if (this.cache.has(key)) {
      return Promise.resolve(this.cache.get(key));
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.cache.set(key, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image "${key}" from ${url}`));
      img.src = url;
    });
  }

  /**
   * Retrieve a previously loaded asset by key.
   * @param {string} key
   * @returns {any}
   */
  get(key) {
    return this.cache.get(key);
  }
}
