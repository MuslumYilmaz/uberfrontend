// Right: begin saves a full copy of the data; rollback restores it and commit discards it.
export default class TransactionalStore {
  #data = new Map();
  // A full copy of the data as it was when each open transaction began.
  #saved = [];

  set(key, value) {
    this.#data.set(key, value);
  }

  get(key) {
    return this.#data.get(key);
  }

  delete(key) {
    return this.#data.delete(key);
  }

  begin() {
    this.#saved.push(new Map(this.#data));
  }

  commit() {
    if (this.#saved.length === 0) {
      return false;
    }
    this.#saved.pop();
    return true;
  }

  rollback() {
    if (this.#saved.length === 0) {
      return false;
    }
    this.#data = this.#saved.pop();
    return true;
  }
}
