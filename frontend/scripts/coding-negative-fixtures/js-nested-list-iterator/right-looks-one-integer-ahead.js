// Right: always keeps the next integer ready, finding it in the constructor and after every next().
export default class NestedIterator {
  // [list, index of the next element to read] for each list on the path; the next integer is found before it is asked for.
  #path;
  #ready = false;
  #value = 0;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#path = [[nestedList, 0]];
    this.#advance();
  }

  #advance() {
    this.#ready = false;
    while (this.#path.length > 0) {
      const top = this.#path[this.#path.length - 1];
      const [list, index] = top;
      if (index >= list.length) {
        this.#path.pop();
        continue;
      }
      top[1] = index + 1;
      const item = list[index];
      if (Array.isArray(item)) {
        this.#path.push([item, 0]);
      } else {
        this.#value = item;
        this.#ready = true;
        return;
      }
    }
  }

  hasNext() {
    return this.#ready;
  }

  next() {
    if (!this.#ready) {
      throw new RangeError('NestedIterator has no integers left');
    }
    const value = this.#value;
    this.#advance();
    return value;
  }
}
