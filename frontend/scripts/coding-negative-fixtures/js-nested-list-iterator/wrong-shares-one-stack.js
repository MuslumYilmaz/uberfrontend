// Wrong: keeps its frames in one module-level array, so a second iterator resets the first one.
// Fails: keeps two iterators over the same input apart, and lets a new iterator walk it again
// One frame per list on the path to the current integer: the list and the index of its next unread element.
const frames = [];

export default class NestedIterator {

  constructor(nestedList) {
    if (!Array.isArray(nestedList)) {
      throw new TypeError('NestedIterator expects an array');
    }
    frames.length = 0;
    frames.push({ list: nestedList, index: 0 });
  }

  hasNext() {
    // Moves to the next integer without taking it, so a second call finds it already in place.
    while (frames.length > 0) {
      const frame = frames[frames.length - 1];
      if (frame.index === frame.list.length) {
        frames.pop();
        continue;
      }
      const item = frame.list[frame.index];
      if (!Array.isArray(item)) {
        return true;
      }
      frame.index++;
      frames.push({ list: item, index: 0 });
    }
    return false;
  }

  next() {
    if (!this.hasNext()) {
      throw new RangeError('NestedIterator has no integers left');
    }
    const frame = frames[frames.length - 1];
    return frame.list[frame.index++];
  }
}
