// Right: a doubly linked list, and memoised recursion on the slice.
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
  #front = null;
  #back = null;
  #count = 0;

  constructor(initial = []) {
    assertInitial(initial);
    for (let i = 0; i < initial.length; i++) {
      this.pushBack(initial[i]);
    }
  }

  pushFront(value) {
    const link = { value, previous: null, next: this.#front };
    if (this.#front === null) {
      this.#back = link;
    } else {
      this.#front.previous = link;
    }
    this.#front = link;
    this.#count++;
    return this.#count;
  }

  pushBack(value) {
    const link = { value, previous: this.#back, next: null };
    if (this.#back === null) {
      this.#front = link;
    } else {
      this.#back.next = link;
    }
    this.#back = link;
    this.#count++;
    return this.#count;
  }

  popFront() {
    if (this.#front === null) {
      return undefined;
    }
    const link = this.#front;
    this.#front = link.next;
    if (this.#front === null) {
      this.#back = null;
    } else {
      this.#front.previous = null;
    }
    this.#count--;
    return link.value;
  }

  popBack() {
    if (this.#back === null) {
      return undefined;
    }
    const link = this.#back;
    this.#back = link.previous;
    if (this.#back === null) {
      this.#front = null;
    } else {
      this.#back.next = null;
    }
    this.#count--;
    return link.value;
  }

  peekFront() {
    return this.#front === null ? undefined : this.#front.value;
  }

  peekBack() {
    return this.#back === null ? undefined : this.#back.value;
  }

  size() {
    return this.#count;
  }

  toArray() {
    const values = [];
    for (let link = this.#front; link !== null; link = link.next) {
      values.push(link.value);
    }
    return values;
  }
}

function canFirstPlayerWin(values) {
  assertRow(values);
  const n = values.length;
  const known = new Uint8Array(n * n);
  const memo = new Float64Array(n * n);
  const bestMargin = (i, j) => {
    if (i > j) {
      return 0;
    }
    const key = i * n + j;
    if (known[key] === 0) {
      memo[key] = Math.max(values[i] - bestMargin(i + 1, j), values[j] - bestMargin(i, j - 1));
      known[key] = 1;
    }
    return memo[key];
  };
  return bestMargin(0, n - 1) >= 0;
}

const dequeGame = { Deque, canFirstPlayerWin };
export default dequeGame;
