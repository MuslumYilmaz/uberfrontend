// Right: two arrays used as stacks that split the values in half when one runs out, and a memoised search that answers even rows at once.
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
  #front = [];
  #back = [];

  constructor(initial = []) {
    assertInitial(initial);
    for (let i = 0; i < initial.length; i++) {
      this.#back.push(initial[i]);
    }
  }

  pushFront(value) {
    this.#front.push(value);
    return this.size();
  }

  pushBack(value) {
    this.#back.push(value);
    return this.size();
  }

  popFront() {
    if (this.#front.length === 0) {
      const half = Math.ceil(this.#back.length / 2);
      this.#front = this.#back.splice(0, half).reverse();
    }
    return this.#front.pop();
  }

  popBack() {
    if (this.#back.length === 0) {
      const half = Math.ceil(this.#front.length / 2);
      this.#back = this.#front.splice(0, half).reverse();
    }
    return this.#back.pop();
  }

  peekFront() {
    if (this.#front.length > 0) {
      return this.#front[this.#front.length - 1];
    }
    return this.#back.length > 0 ? this.#back[0] : undefined;
  }

  peekBack() {
    if (this.#back.length > 0) {
      return this.#back[this.#back.length - 1];
    }
    return this.#front.length > 0 ? this.#front[0] : undefined;
  }

  size() {
    return this.#front.length + this.#back.length;
  }

  toArray() {
    return [...this.#front].reverse().concat(this.#back);
  }
}

function canFirstPlayerWin(values) {
  assertRow(values);
  if (values.length % 2 === 0) {
    return true;
  }
  const n = values.length;
  const memo = new Map();
  const margin = (i, j) => {
    if (i === j) {
      return values[i];
    }
    const key = i * n + j;
    if (!memo.has(key)) {
      memo.set(key, Math.max(values[i] - margin(i + 1, j), values[j] - margin(i, j - 1)));
    }
    return memo.get(key);
  };
  return margin(0, n - 1) >= 0;
}

export default { Deque, canFirstPlayerWin };
