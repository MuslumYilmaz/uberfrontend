// Wrong: skips the input check, so a string or an object with a length is walked instead of rejected with a TypeError.
// Fails: throws a TypeError from the constructor when the input is not an array
export default class NestedIterator {
  // One frame per list on the path to the current integer: the list and the index of its next unread element.
  #frames;

  constructor(nestedList) {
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
      throw new RangeError('NestedIterator has no integers left');
    }
    const frame = this.#frames[this.#frames.length - 1];
    return frame.list[frame.index++];
  }
}
