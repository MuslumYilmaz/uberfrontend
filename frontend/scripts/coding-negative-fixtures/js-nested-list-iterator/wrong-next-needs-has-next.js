// Wrong: expects hasNext to have run first, so next() alone returns an inner list or undefined instead of the next integer.
// Fails: returns every integer from next alone, with no hasNext call in between
// Fails: throws a RangeError from next once every integer is returned, on every later call too
// Fails: leaves the input list and every list inside it unchanged
// Fails: walks a frozen input
// Fails: keeps two iterators over the same input apart, and lets a new iterator walk it again
// Fails: does not read inside a list while three or more integers before it are still to be returned
export default class NestedIterator {
  // One frame per list on the path to the current integer: the list and the index of its next unread element.
  #frames;

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    this.#frames = [{ list: nestedList, index: 0 }];
  }

  hasNext() {
    // Moves to the next integer without taking it, so a second call finds it already in place.
    while (this.#frames.length > 0) {
      const frame = this.#frames[this.#frames.length - 1];
      if (frame.index === frame.list.length) {
        this.#frames.pop();
        continue;
      }
      const item = frame.list[frame.index];
      if (!Array.isArray(item)) {
        return true;
      }
      frame.index++;
      this.#frames.push({ list: item, index: 0 });
    }
    return false;
  }

  next() {
    const frame = this.#frames[this.#frames.length - 1];
    if (frame === undefined) {
      throw new RangeError('NestedIterator has no integers left');
    }
    return frame.list[frame.index++];
  }
}
