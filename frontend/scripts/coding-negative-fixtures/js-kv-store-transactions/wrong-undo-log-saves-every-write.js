// Wrong: saves the old value on every write, so a key written twice rolls back to the value in between.
// Fails: rollback restores overwritten and deleted keys and drops new ones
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
        if (!parent.has(key)) {
          parent.set(key, before);
        }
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
    if (log !== undefined) {
      log.set(key, this.#data.has(key) ? this.#data.get(key) : MISSING);
    }
  }
}
