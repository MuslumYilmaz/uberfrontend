// Wrong: copies the delete marker into the store at the outermost commit instead of deleting the key.
// Fails: delete returns whether the key had a value
// Fails: an outermost commit keeps the writes for good
// Fails: a delete and a set of the same key in one transaction leave the last one standing
// Marks a key deleted inside a transaction, so it hides a value from the layers below.
const DELETED = Symbol('deleted');

export default class TransactionalStore {
  #data = new Map();
  #layers = [];

  set(key, value) {
    this.#top().set(key, value);
  }

  get(key) {
    for (let i = this.#layers.length - 1; i >= 0; i--) {
      if (this.#layers[i].has(key)) {
        const value = this.#layers[i].get(key);
        return value === DELETED ? undefined : value;
      }
    }
    return this.#data.get(key);
  }

  delete(key) {
    const had = this.#has(key);
    if (this.#layers.length === 0) {
      this.#data.delete(key);
    } else {
      this.#top().set(key, DELETED);
    }
    return had;
  }

  begin() {
    this.#layers.push(new Map());
  }

  commit() {
    if (this.#layers.length === 0) {
      return false;
    }
    const layer = this.#layers.pop();
    for (const [key, value] of layer) {
      if (this.#layers.length > 0) {
        this.#top().set(key, value);
      } else {
        this.#data.set(key, value);
      }
    }
    return true;
  }

  rollback() {
    if (this.#layers.length === 0) {
      return false;
    }
    this.#layers.pop();
    return true;
  }

  #top() {
    return this.#layers.length > 0 ? this.#layers[this.#layers.length - 1] : this.#data;
  }

  #has(key) {
    for (let i = this.#layers.length - 1; i >= 0; i--) {
      if (this.#layers[i].has(key)) {
        return this.#layers[i].get(key) !== DELETED;
      }
    }
    return this.#data.has(key);
  }
}
