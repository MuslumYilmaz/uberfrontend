// Wrong: flattens the whole input into an array in the constructor, so it reads lists long before the walk reaches them.
// Fails: does not read inside a list while three or more integers before it are still to be returned
export default class NestedIterator {
  #values = [];
  #position = 0;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    const collect = (list) => {
      for (const item of list) {
        if (Array.isArray(item)) {
          collect(item);
        } else {
          this.#values.push(item);
        }
      }
    };
    collect(nestedList);
  }

  hasNext() {
    return this.#position < this.#values.length;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return this.#values[this.#position++];
  }
}
