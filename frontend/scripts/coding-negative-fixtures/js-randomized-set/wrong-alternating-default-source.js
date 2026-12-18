// Wrong: falls back to a built-in source that takes turns between a low and a high draw instead of Math.random.
// Fails: uses Math.random when no random source is given
export default class RandomizedSet {
  #values = [];
  #positions = new Map();
  #random;

  // A built-in source that takes turns between a low and a high draw.
  static #alternating() {
    let high = false;
    return () => {
      high = !high;
      return high ? 0.1 : 0.9;
    };
  }

  constructor(random = RandomizedSet.#alternating()) {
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
    const last = this.#values[this.#values.length - 1];
    this.#values[position] = last;
    this.#positions.set(last, position);
    this.#positions.delete(value);
    this.#values.pop();
    return true;
  }

  getRandom() {
    if (this.#values.length === 0) {
      throw new RangeError('getRandom needs at least one value');
    }
    return this.#values[Math.floor(this.#random() * this.#values.length)];
  }
}