// Wrong: pops the integer inside hasNext, so every extra hasNext call skips one and next only returns what hasNext took.
// Fails: returns the integers in order, left to right through every level
// Fails: returns 0 and negative integers like any other integer
// Fails: skips empty lists at the start, in the middle and at the very end
// Fails: gives the same answer from hasNext however often it is called, without skipping an integer
// Fails: walks lists nested 1,000 levels deep
// Fails: leaves the input list and every list inside it unchanged
// Fails: walks a frozen input
// Fails: keeps two iterators over the same input apart, and lets a new iterator walk it again
// Fails: does not read inside a list while three or more integers before it are still to be returned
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
    while (this.#stack.length > 0) {
      const top = this.#stack.pop();
      if (!Array.isArray(top)) {
        this.current = top;
        return true;
      }
      this.#stack.push(...[...top].reverse());
    }
    return false;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return this.current;
  }
}
