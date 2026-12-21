// Wrong: answers hasNext with "the stack is not empty", so it says true when only empty lists are left and next then returns undefined.
// Fails: skips empty lists at the start, in the middle and at the very end
// Fails: reports no integer for a list that holds only empty lists, at any depth
// Fails: throws a RangeError from next once every integer is returned, on every later call too
// Fails: walks lists nested 1,000 levels deep
// Fails: walks 200,000 integers in 100,000 lists, and 100,000 empty lists in a row, in well under a second
export default class NestedIterator {
  #stack;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#stack = [...nestedList].reverse();
  }

  hasNext() {
    return this.#stack.length > 0;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    while (Array.isArray(this.#stack[this.#stack.length - 1])) {
      const list = this.#stack.pop();
      this.#stack.push(...[...list].reverse());
    }
    return this.#stack.pop();
  }
}
