/**
 * A Map that forgets: `rotate()` starts a new generation and drops every entry that the last one did not read, with
 * `has` or `get`. For values made from file text in a script that reads many commits. Neighbouring commits share
 * almost every file, so only the last generation is worth keeping, and memory no longer grows with the history.
 */
export class RecentCache {
  #current = new Map();
  #previous = new Map();

  has(key) {
    if (this.#current.has(key)) return true;
    if (!this.#previous.has(key)) return false;
    this.#current.set(key, this.#previous.get(key));
    return true;
  }

  get(key) {
    return this.has(key) ? this.#current.get(key) : undefined;
  }

  set(key, value) {
    this.#current.set(key, value);
    return this;
  }

  rotate() {
    this.#previous = this.#current;
    this.#current = new Map();
  }
}
