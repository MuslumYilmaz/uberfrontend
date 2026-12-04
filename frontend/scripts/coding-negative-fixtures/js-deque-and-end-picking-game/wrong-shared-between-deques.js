// Wrong: keeps the links in one module-level record that every new deque resets, so two deques share their values.
// Fails: copies the starting values and never shares storage with the caller or another deque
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

const shared = { front: null, back: null, count: 0 };

class Deque {
  constructor(initial = []) {
    assertInitial(initial);
    shared.front = null;
    shared.back = null;
    shared.count = 0;
    for (let i = 0; i < initial.length; i++) {
      this.pushBack(initial[i]);
    }
  }

  pushFront(value) {
    const link = { value, previous: null, next: shared.front };
    if (shared.front === null) {
      shared.back = link;
    } else {
      shared.front.previous = link;
    }
    shared.front = link;
    shared.count++;
    return shared.count;
  }

  pushBack(value) {
    const link = { value, previous: shared.back, next: null };
    if (shared.back === null) {
      shared.front = link;
    } else {
      shared.back.next = link;
    }
    shared.back = link;
    shared.count++;
    return shared.count;
  }

  popFront() {
    if (shared.front === null) {
      return undefined;
    }
    const link = shared.front;
    shared.front = link.next;
    if (shared.front === null) {
      shared.back = null;
    } else {
      shared.front.previous = null;
    }
    shared.count--;
    return link.value;
  }

  popBack() {
    if (shared.back === null) {
      return undefined;
    }
    const link = shared.back;
    shared.back = link.previous;
    if (shared.back === null) {
      shared.front = null;
    } else {
      shared.back.next = null;
    }
    shared.count--;
    return link.value;
  }

  peekFront() {
    return shared.front === null ? undefined : shared.front.value;
  }

  peekBack() {
    return shared.back === null ? undefined : shared.back.value;
  }

  size() {
    return shared.count;
  }

  toArray() {
    const values = [];
    for (let link = shared.front; link !== null; link = link.next) {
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
