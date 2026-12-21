// Wrong: splits each list into its first element and the rest without checking that the list is empty, so an empty list gives undefined as a value.
// Fails: returns 0 and negative integers like any other integer
// Fails: skips empty lists at the start, in the middle and at the very end
// Fails: reports no integer for a list that holds only empty lists, at any depth
// Fails: gives the same answer from hasNext however often it is called, without skipping an integer
// Fails: returns every integer from next alone, with no hasNext call in between
// Fails: throws a RangeError from next once every integer is returned, on every later call too
// Fails: walks lists nested 1,000 levels deep
// Fails: leaves the input list and every list inside it unchanged
// Fails: walks a frozen input
// Fails: walks 200,000 integers in 100,000 lists, and 100,000 empty lists in a row, in well under a second
export default class NestedIterator {
  #stack;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#stack = [...nestedList].reverse();
  }

  // Opens lists until an integer is on top, splitting each list into its first element and the rest.
  #settle() {
    while (this.#stack.length > 0 && Array.isArray(this.#stack[this.#stack.length - 1])) {
      const [first, ...rest] = this.#stack.pop();
      this.#stack.push(...rest.reverse(), first);
    }
  }

  hasNext() {
    this.#settle();
    return this.#stack.length > 0;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return this.#stack.pop();
  }
}
