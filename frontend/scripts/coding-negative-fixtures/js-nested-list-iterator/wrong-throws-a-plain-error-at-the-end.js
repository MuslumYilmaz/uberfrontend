// Wrong: throws a plain Error past the end, not a RangeError.
// Fails: throws a RangeError from next once every integer is returned, on every later call too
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
    if (!this.hasNext()) {
      throw new Error('NestedIterator has no integers left');
    }
    const frame = this.#frames[this.#frames.length - 1];
    return frame.list[frame.index++];
  }
}
