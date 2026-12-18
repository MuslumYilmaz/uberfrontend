// Wrong: keeps one array and removes with splice, which shifts values and compares with indexOf.
// Fails: compares values the way a Set does
// Fails: keeps positions 0 to size - 1 in the stated order after removals, and can then remove the value that moved
export default class RandomizedSet {
  // One array: includes, indexOf and splice all walk or shift it, so insert and remove are O(n).
  #values = [];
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
    if (this.#values.includes(value)) {
      return false;
    }
    this.#values.push(value);
    return true;
  }

  remove(value) {
    const position = this.#values.indexOf(value);
    if (position === -1) {
      return false;
    }
    this.#values.splice(position, 1);
    return true;
  }

  getRandom() {
    if (this.#values.length === 0) {
      throw new RangeError('getRandom needs at least one value');
    }
    return this.#values[Math.floor(this.#random() * this.#values.length)];
  }
}
