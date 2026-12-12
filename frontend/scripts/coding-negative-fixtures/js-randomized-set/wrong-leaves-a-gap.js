// Wrong: leaves a gap in the array instead of filling it.
// Fails: returns whether insert and remove changed the set
// Fails: compares values the way a Set does
// Fails: keeps positions 0 to size - 1 in the stated order after removals, and can then remove the value that moved
// Fails: removes the value in the last position without leaving it behind
// Fails: throws a RangeError from getRandom on an empty set, also after removing everything
// Fails: calls the random source once per pick, and never from insert, remove or an empty set
// Fails: reads position Math.floor(random() * size), so each value gets an equal share of draws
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
    this.#values[position] = undefined;
    this.#positions.delete(value);
    return true;
  }

  getRandom() {
    if (this.#values.length === 0) {
      throw new RangeError('getRandom needs at least one value');
    }
    return this.#values[Math.floor(this.#random() * this.#values.length)];
  }
}
