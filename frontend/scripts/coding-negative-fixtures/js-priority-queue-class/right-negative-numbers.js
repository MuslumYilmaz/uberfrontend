// Right: works with negative numbers in both functions, so minute 0 comes out as -0
class PriorityQueue {
  constructor(compare) {
    this.compare = compare;
    this.items = [undefined]; // The first item stands at position 1, so the parent of p is at p / 2.
  }

  get size() {
    return this.items.length - 1;
  }

  peek() {
    return this.items[1];
  }

  push(item) {
    const { items, compare } = this;
    let position = items.length;
    while (position > 1 && compare(item, items[position >> 1]) < 0) {
      items[position] = items[position >> 1];
      position >>= 1;
    }
    items[position] = item;
  }

  pop() {
    const { items, compare } = this;
    if (items.length === 1) return undefined;
    const first = items[1];
    const last = items.pop();
    if (items.length === 1) return first;
    let position = 1;
    while (2 * position < items.length) {
      let child = 2 * position;
      if (child + 1 < items.length && compare(items[child + 1], items[child]) < 0) child += 1;
      if (compare(items[child], last) >= 0) break;
      items[position] = items[child];
      position = child;
    }
    items[position] = last;
    return first;
  }
}

const smallestFirst = (a, b) => a - b;

function tripStarts(backAt, trips, closing) {
  const boats = new PriorityQueue((a, b) => b - a); // the largest first
  for (const minute of backAt) boats.push(0 - minute);
  const starts = [];
  for (const minutes of trips) {
    const start = -(boats.pop() ?? -Infinity);
    const goes = start + minutes <= closing;
    starts.push(goes ? start : null);
    if (start !== Infinity) boats.push(goes ? -(start + minutes) : -start);
  }
  return starts;
}

function cheapestCrew(people, count) {
  const byRate = people.map(({ skill, lowestFee }) => [lowestFee / skill, skill]).sort(([a], [b]) => a - b);
  const crew = new PriorityQueue(smallestFirst);
  let points = 0;
  let lowest = Infinity;
  for (const [rate, skill] of byRate) {
    points += skill;
    crew.push(-skill);
    if (crew.size > count) points += crew.pop();
    if (crew.size === count) lowest = Math.min(lowest, points * rate);
  }
  return lowest === Infinity ? null : lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
