// Wrong: keeps positions in a plain object, so 1 and '1' share a key.
// Fails: compares values the way a Set does
export default class RandomizedSet {
  // Every value once, with no gaps, so a random position is a fair pick.
  #values = [];
  // value -> its position in #values. A Map compares keys the way a Set does, so 1 and '1' stay apart.
  #positions = {};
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
    if (Object.hasOwn(this.#positions, value)) {
      return false;
    }
    this.#positions[value] = this.#values.length;
    this.#values.push(value);
    return true;
  }

  remove(value) {
    const position = Object.hasOwn(this.#positions, value) ? this.#positions[value] : undefined;
    if (position === undefined) {
      return false;
    }
    // Move the last value into the gap and drop the last slot: nothing shifts, so this is O(1).
    const last = this.#values[this.#values.length - 1];
    this.#values[position] = last;
    this.#positions[last] = position;
    // Delete after setting: when value is the last one, this removes it for good.
    delete this.#positions[value];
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
