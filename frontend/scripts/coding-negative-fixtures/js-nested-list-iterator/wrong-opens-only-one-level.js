// Wrong: opens lists only one level below the input, so a list inside an inner list comes out of next() as a value.
// Fails: returns the integers in order, left to right through every level
// Fails: returns 0 and negative integers like any other integer
// Fails: skips empty lists at the start, in the middle and at the very end
// Fails: reports no integer for a list that holds only empty lists, at any depth
// Fails: gives the same answer from hasNext however often it is called, without skipping an integer
// Fails: returns every integer from next alone, with no hasNext call in between
// Fails: throws a RangeError from next once every integer is returned, on every later call too
// Fails: walks lists nested 1,000 levels deep
// Fails: leaves the input list and every list inside it unchanged
// Fails: walks a frozen input
// Fails: keeps two iterators over the same input apart, and lets a new iterator walk it again
// Fails: does not read inside a list while three or more integers before it are still to be returned
// Fails: walks 200,000 integers in 100,000 lists, and 100,000 empty lists in a row, in well under a second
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
      if (this.#frames.length > 1) {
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
