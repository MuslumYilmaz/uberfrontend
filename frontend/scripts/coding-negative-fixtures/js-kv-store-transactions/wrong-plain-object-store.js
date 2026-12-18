// Wrong: keeps the data in plain objects, where constructor and __proto__ are already taken.
// Fails: treats any string as a key, such as constructor or __proto__
const DELETED = Symbol('deleted');

export default class TransactionalStore {
  #layers = [{}];

  set(key, value) {
    this.#layers[this.#layers.length - 1][key] = value;
  }

  get(key) {
    for (let i = this.#layers.length - 1; i >= 0; i--) {
      if (key in this.#layers[i]) {
        const value = this.#layers[i][key];
        return value === DELETED ? undefined : value;
      }
    }
    return undefined;
  }

  delete(key) {
    const had = this.get(key) !== undefined;
    if (this.#layers.length === 1) {
      delete this.#layers[0][key];
    } else {
      this.#layers[this.#layers.length - 1][key] = DELETED;
    }
    return had;
  }

  begin() {
    this.#layers.push({});
  }

  commit() {
    if (this.#layers.length === 1) {
      return false;
    }
    const layer = this.#layers.pop();
    const below = this.#layers[this.#layers.length - 1];
    for (const key of Object.keys(layer)) {
      if (layer[key] === DELETED && this.#layers.length === 1) {
        delete below[key];
      } else {
        below[key] = layer[key];
      }
    }
    return true;
  }

  rollback() {
    if (this.#layers.length === 1) {
      return false;
    }
    this.#layers.pop();
    return true;
  }
}
