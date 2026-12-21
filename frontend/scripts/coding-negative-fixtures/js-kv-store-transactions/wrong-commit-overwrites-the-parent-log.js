// Wrong: copies the inner log over the parent's entries on commit, so a rollback of the parent restores a value written inside it.
// Fails: an inner commit merges into the transaction below, so an outer rollback drops both
// Fails: with three transactions open, commit and rollback close only the newest one
// Stands for "the key had no value" in an undo log.
const MISSING = Symbol('missing');

export default class TransactionalStore {
  #data = new Map();
  // One undo log per open transaction: each key it touched, with the value it had before.
  #undo = [];

  set(key, value) {
    this.#remember(key);
    this.#data.set(key, value);
  }

  get(key) {
    return this.#data.get(key);
  }

  delete(key) {
    this.#remember(key);
    return this.#data.delete(key);
  }

  begin() {
    this.#undo.push(new Map());
  }

  commit() {
    const log = this.#undo.pop();
    if (log === undefined) {
      return false;
    }
    const parent = this.#undo[this.#undo.length - 1];
    if (parent !== undefined) {
      for (const [key, before] of log) {
        parent.set(key, before);
      }
    }
    return true;
  }

  rollback() {
    const log = this.#undo.pop();
    if (log === undefined) {
      return false;
    }
    for (const [key, before] of log) {
      if (before === MISSING) {
        this.#data.delete(key);
      } else {
        this.#data.set(key, before);
      }
    }
    return true;
  }

  #remember(key) {
    const log = this.#undo[this.#undo.length - 1];
    if (log !== undefined && !log.has(key)) {
      log.set(key, this.#data.has(key) ? this.#data.get(key) : MISSING);
    }
  }
}
