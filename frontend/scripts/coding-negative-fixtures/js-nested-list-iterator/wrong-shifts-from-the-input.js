// Wrong: walks by calling shift() on the caller's lists, so it empties the input and throws on a frozen one.
// Fails: leaves the input list and every list inside it unchanged
// Fails: walks a frozen input
// Fails: keeps two iterators over the same input apart, and lets a new iterator walk it again
// Fails: does not read inside a list while three or more integers before it are still to be returned
export default class NestedIterator {
  #lists;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#lists = [nestedList];
  }

  hasNext() {
    while (this.#lists.length > 0) {
      const list = this.#lists[this.#lists.length - 1];
      if (list.length === 0) {
        this.#lists.pop();
      } else if (Array.isArray(list[0])) {
        this.#lists.push(list.shift());
      } else {
        return true;
      }
    }
    return false;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return this.#lists[this.#lists.length - 1].shift();
  }
}
