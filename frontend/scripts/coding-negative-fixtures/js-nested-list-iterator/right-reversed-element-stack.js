// Right: a stack of elements: opening a list pushes its elements last to first, so the next one to read is on top.
export default class NestedIterator {
  // Elements waiting to be read, the next one on top: opening a list replaces it with its elements, last pushed first.
  #stack = [];

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#pushElements(nestedList);
  }

  #pushElements(list) {
    for (let i = list.length - 1; i >= 0; i--) {
      this.#stack.push(list[i]);
    }
  }

  hasNext() {
    while (this.#stack.length > 0) {
      const top = this.#stack[this.#stack.length - 1];
      if (!Array.isArray(top)) {
        return true;
      }
      this.#stack.pop();
      this.#pushElements(top);
    }
    return false;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return this.#stack.pop();
  }
}
