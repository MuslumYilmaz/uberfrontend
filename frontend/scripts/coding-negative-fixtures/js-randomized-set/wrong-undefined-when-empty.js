// Wrong: returns undefined from an empty set instead of throwing.
// Fails: throws a RangeError from getRandom on an empty set, also after removing everything
// Fails: calls the random source once per pick, and never from insert, remove or an empty set
export default class RandomizedSet {
  // Every value once, with no gaps, so a random position is a fair pick.
  #values = [];
  // value -> its position in #values. A Map compares keys the way a Set does, so 1 and '1' stay apart.
  #positions = new Map();
  #random;

  constructor(random = Math.random) {
    if (typeof random !== 'function') {
      throw new TypeError('RandomizedSet expects random to be a function');
    }
    this.#random = random;
  }

  get size() {
    return this.#values.length;
  }

  insert(value) {
    if (this.#positions.has(value)) {
      return false;
    }
    this.#positions.set(value, this.#values.length);
    this.#values.push(value);
    return true;
  }

  remove(value) {
    const position = this.#positions.get(value);
    if (position === undefined) {
      return false;
    }
    // Move the last value into the gap and drop the last slot: nothing shifts, so this is O(1).
    const last = this.#values[this.#values.length - 1];
    this.#values[position] = last;
    this.#positions.set(last, position);
    // Delete after setting: when value is the last one, this removes it for good.
    this.#positions.delete(value);
    this.#values.pop();
    return true;
  }

  getRandom() {
    return this.#values[Math.floor(this.#random() * this.#values.length)];
  }
}
