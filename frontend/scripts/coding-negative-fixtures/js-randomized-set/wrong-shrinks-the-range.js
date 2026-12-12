// Wrong: picks with Math.floor(random() * (size - 0.01)), which shrinks every share a little, so a draw at the very start of a share reads the position before it and the last value gets about 1% fewer draws.
// Fails: reads position Math.floor(random() * size), so each value gets an equal share of draws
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
    if (this.#values.length === 0) {
      throw new RangeError('getRandom needs at least one value');
    }
    return this.#values[Math.floor(this.#random() * (this.#values.length - 0.01))];
  }
}
