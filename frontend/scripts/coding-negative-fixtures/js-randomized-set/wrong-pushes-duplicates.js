// Wrong: inserts a value that is already there a second time.
// Fails: returns whether insert and remove changed the set
// Fails: compares values the way a Set does
// Fails: keeps the values in insertion order, one per position
// Fails: handles 200,000 mixed operations on up to 20,000 values, then removes 100,000 values from the back and 100,000 from the front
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
    return this.#values[Math.floor(this.#random() * this.#values.length)];
  }
}
