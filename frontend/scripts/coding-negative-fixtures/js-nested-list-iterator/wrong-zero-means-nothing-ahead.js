// Wrong: keeps a lookahead value and tests it with if (!ahead), so a waiting 0 is overwritten by the next value.
// Fails: returns 0 and negative integers like any other integer
// Fails: walks a frozen input
// Yields the integers of list in order, opening each inner list only when the loop reaches it.
function* walk(list) {
  for (const item of list) {
    if (Array.isArray(item)) {
      yield* walk(item);
    } else {
      yield item;
    }
  }
}

export default class NestedIterator {
  #values;
  // hasNext pulls one integer ahead and keeps it here until next takes it.
  #ahead = null;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#values = walk(nestedList);
  }

  hasNext() {
    if (!this.#ahead) {
      const step = this.#values.next();
      if (step.done) {
        return false;
      }
      this.#ahead = step.value;
    }
    return true;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    const value = this.#ahead;
    this.#ahead = null;
    return value;
  }
}
