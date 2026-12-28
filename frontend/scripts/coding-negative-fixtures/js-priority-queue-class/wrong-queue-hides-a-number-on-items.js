// Wrong: push writes a number on every object. The property is hidden from loops, but the object has changed.
// Fails: returns the pushed objects themselves and does not change them
class PriorityQueue {
  constructor(compare) {
    this.compare = compare;
    this.items = [];
    this.arrivals = 0;
  }

  get size() {
    return this.items.length;
  }

  peek() {
    return this.items[this.items.length - 1];
  }

  pop() {
    return this.items.pop();
  }

  push(item) {
    if (item !== null && typeof item === 'object' && Object.isExtensible(item) && !Object.hasOwn(item, 'queuedAt')) {
      this.arrivals += 1;
      Object.defineProperty(item, 'queuedAt', { value: this.arrivals });
    }
    let low = 0;
    let high = this.items.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.compare(item, this.items[middle]) < 0) low = middle + 1;
      else high = middle;
    }
    this.items.splice(low, 0, item);
  }
}

function tripStarts(backAt, trips, closing) {
  const boatsAt = new Int32Array(closing + 1);
  for (const minute of backAt) if (minute <= closing) boatsAt[minute] += 1;
  let now = 0;
  return trips.map((minutes) => {
    while (now < closing && boatsAt[now] === 0) now += 1;
    if (boatsAt[now] === 0 || now + minutes > closing) return null;
    boatsAt[now] -= 1;
    boatsAt[now + minutes] += 1;
    return now;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const byRate = [...people].sort((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  const crew = new Int32Array(count + 1);
  let size = 0;
  let points = 0;
  let lowest = Infinity;
  for (const { skill, lowestFee } of byRate) {
    let low = 0;
    let high = size;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (crew[middle] <= skill) low = middle + 1;
      else high = middle;
    }
    crew.copyWithin(low + 1, low, size);
    crew[low] = skill;
    size += 1;
    points += skill;
    if (size > count) {
      size -= 1;
      points -= crew[size];
    }
    if (size === count) lowest = Math.min(lowest, (points * lowestFee) / skill);
  }
  return lowest;
}

export default { PriorityQueue, tripStarts, cheapestCrew };