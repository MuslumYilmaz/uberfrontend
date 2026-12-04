// Wrong: searches the first player's moves but assumes the second player always takes the larger end.
// Fails: decides whether the first player wins when both play their best, negative numbers included
// Fails: answers rows of 799 and 800 numbers
// Fails: agrees with an exhaustive game search on generated rows
const LIMIT = 1000000000;

function assertInitial(initial) {
  if (!Array.isArray(initial)) {
    throw new TypeError('Deque expects an array of starting values');
  }
}

function assertRow(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('canFirstPlayerWin expects an array of integers');
  }
  for (const value of values) {
    if (!Number.isInteger(value) || value < -LIMIT || value > LIMIT) {
      throw new TypeError('canFirstPlayerWin expects integers from -1,000,000,000 to 1,000,000,000');
    }
  }
}

class Deque {
  #slots;
  #head = 0;
  #count = 0;

  constructor(initial = []) {
    assertInitial(initial);
    this.#slots = new Array(Math.max(8, initial.length)).fill(undefined);
    for (let i = 0; i < initial.length; i++) {
      this.#slots[i] = initial[i];
    }
    this.#count = initial.length;
  }

  #grow() {
    const larger = new Array(this.#slots.length * 2).fill(undefined);
    for (let i = 0; i < this.#count; i++) {
      larger[i] = this.#slots[(this.#head + i) % this.#slots.length];
    }
    this.#slots = larger;
    this.#head = 0;
  }

  pushFront(value) {
    if (this.#count === this.#slots.length) {
      this.#grow();
    }
    this.#head = (this.#head - 1 + this.#slots.length) % this.#slots.length;
    this.#slots[this.#head] = value;
    this.#count++;
    return this.#count;
  }

  pushBack(value) {
    if (this.#count === this.#slots.length) {
      this.#grow();
    }
    this.#slots[(this.#head + this.#count) % this.#slots.length] = value;
    this.#count++;
    return this.#count;
  }

  popFront() {
    if (this.#count === 0) {
      return undefined;
    }
    const value = this.#slots[this.#head];
    this.#slots[this.#head] = undefined;
    this.#head = (this.#head + 1) % this.#slots.length;
    this.#count--;
    return value;
  }

  popBack() {
    if (this.#count === 0) {
      return undefined;
    }
    const last = (this.#head + this.#count - 1) % this.#slots.length;
    const value = this.#slots[last];
    this.#slots[last] = undefined;
    this.#count--;
    return value;
  }

  peekFront() {
    return this.#count === 0 ? undefined : this.#slots[this.#head];
  }

  peekBack() {
    return this.#count === 0 ? undefined : this.#slots[(this.#head + this.#count - 1) % this.#slots.length];
  }

  size() {
    return this.#count;
  }

  toArray() {
    const values = [];
    for (let i = 0; i < this.#count; i++) {
      values.push(this.#slots[(this.#head + i) % this.#slots.length]);
    }
    return values;
  }
}

function canFirstPlayerWin(values) {
  assertRow(values);
  const n = values.length;
  const memo = new Map();
  const firstLead = (i, j) => {
    if (i > j) {
      return 0;
    }
    const key = i * n + j;
    if (!memo.has(key)) {
      memo.set(key, Math.max(values[i] + secondReply(i + 1, j), values[j] + secondReply(i, j - 1)));
    }
    return memo.get(key);
  };
  const secondReply = (i, j) => {
    if (i > j) {
      return 0;
    }
    return values[i] >= values[j] ? firstLead(i + 1, j) - values[i] : firstLead(i, j - 1) - values[j];
  };
  return firstLead(0, n - 1) >= 0;
}

const dequeGame = { Deque, canFirstPlayerWin };
export default dequeGame;
