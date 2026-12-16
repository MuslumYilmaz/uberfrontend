// Wrong: keeps the data and the transactions at module level, so every store shares them.
// Fails: keeps two stores apart
// Every store reads and writes the same module-level data.
const DELETED = Symbol('deleted');
const data = new Map();
const layers = [];

export default class TransactionalStore {
  constructor() {
    data.clear();
    layers.length = 0;
  }

  set(key, value) {
    (layers.length > 0 ? layers[layers.length - 1] : data).set(key, value);
  }

  get(key) {
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i].has(key)) {
        const value = layers[i].get(key);
        return value === DELETED ? undefined : value;
      }
    }
    return data.get(key);
  }

  delete(key) {
    const had = this.get(key) !== undefined || (layers.length === 0 && data.has(key));
    if (layers.length === 0) {
      data.delete(key);
    } else {
      layers[layers.length - 1].set(key, DELETED);
    }
    return had;
  }

  begin() {
    layers.push(new Map());
  }

  commit() {
    if (layers.length === 0) {
      return false;
    }
    const layer = layers.pop();
    for (const [key, value] of layer) {
      if (layers.length > 0) {
        layers[layers.length - 1].set(key, value);
      } else if (value === DELETED) {
        data.delete(key);
      } else {
        data.set(key, value);
      }
    }
    return true;
  }

  rollback() {
    if (layers.length === 0) {
      return false;
    }
    layers.pop();
    return true;
  }
}
