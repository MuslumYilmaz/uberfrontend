// Wrong: the queue writes a number on every item that waits and takes it off again in pop.
// Fails: returns the pushed objects themselves and does not change them
class PriorityQueue {
  #items = [];
  #compare;
  #pushes = 0;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#items.length;
  }

  peek() {
    return this.#items[this.#items.length - 1];
  }

  push(item) {
    this.#pushes += 1;
    if (item !== null && typeof item === 'object' && !Object.isFrozen(item)) {
      item.queuedAt = this.#pushes;
    }
    let low = 0;
    let high = this.#items.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.#compare(item, this.#items[middle]) < 0) low = middle + 1;
      else high = middle;
    }
    this.#items.splice(low, 0, item);
  }

  pop() {
    const item = this.#items.pop();
    if (item !== null && typeof item === 'object' && !Object.isFrozen(item)) {
      delete item.queuedAt;
    }
    return item;
  }
}

function tripStarts(backAt, trips, closing) {
  const boats = new Int32Array(closing + 1);
  for (const minute of backAt) if (minute <= closing) boats[minute] += 1;
  let now = 0;
  return trips.map((minutes) => {
    while (now <= closing && boats[now] === 0) now += 1;
    if (now + minutes > closing) return null;
    boats[now] -= 1;
    boats[now + minutes] += 1;
    return now;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const sorted = [...people].sort((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  const buckets = new Int32Array(2001);
  let size = 0;
  let points = 0;
  let top = 2000;
  let best = Infinity;
  for (const { skill, lowestFee } of sorted) {
    buckets[skill] += 1;
    points += skill;
    size += 1;
    if (skill > top) top = skill;
    if (size > count) {
      while (buckets[top] === 0) top -= 1;
      buckets[top] -= 1;
      points -= top;
      size -= 1;
    }
    if (size === count) best = Math.min(best, (points * lowestFee) / skill);
  }
  return best;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
