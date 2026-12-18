// Right: a second Map from position to value stands in for the array.
export default class RandomizedSet {
  // position -> value and value -> position: a Map stands in for the array.
  #byPosition = new Map();
  #positions = new Map();
  #random;

  constructor(random = Math.random) {
    if (typeof random !== 'function') {
      throw new TypeError('RandomizedSet expects random to be a function');
    }
    this.#random = random;
  }

  get size() {
    return this.#byPosition.size;
  }

  insert(value) {
    if (this.#positions.has(value)) {
      return false;
    }
    this.#positions.set(value, this.#byPosition.size);
    this.#byPosition.set(this.#byPosition.size, value);
    return true;
  }

  remove(value) {
    if (!this.#positions.has(value)) {
      return false;
    }
    const position = this.#positions.get(value);
    const lastPosition = this.#byPosition.size - 1;
    const last = this.#byPosition.get(lastPosition);
    this.#byPosition.set(position, last);
    this.#positions.set(last, position);
    this.#byPosition.delete(lastPosition);
    this.#positions.delete(value);
    return true;
  }

  getRandom() {
    if (this.#byPosition.size === 0) {
      throw new RangeError('getRandom needs at least one value');
    }
    return this.#byPosition.get(Math.floor(this.#random() * this.#byPosition.size));
  }
}
