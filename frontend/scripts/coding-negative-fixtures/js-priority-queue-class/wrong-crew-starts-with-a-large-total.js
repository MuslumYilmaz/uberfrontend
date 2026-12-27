// Wrong: cheapestCrew begins with 10 billion as the lowest total so far. The total of a large crew can be higher.
// Fails: works with 2,000 skill points and with a total above 4 billion
class PriorityQueue {
  #items = [];
  #compare;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#items.length;
  }

  peek() {
    return this.#items[0];
  }

  push(item) {
    const items = this.#items;
    let position = items.length;
    items.push(item);
    while (position > 0) {
      const parent = (position - 1) >> 1;
      if (!(this.#compare(item, items[parent]) < 0)) break;
      items[position] = items[parent];
      position = parent;
    }
    items[position] = item;
  }

  pop() {
    const items = this.#items;
    if (items.length === 0) return undefined;
    const first = items[0];
    const last = items.pop();
    if (items.length > 0) {
      let position = 0;
      while (2 * position + 1 < items.length) {
        let child = 2 * position + 1;
        if (child + 1 < items.length && this.#compare(items[child + 1], items[child]) < 0) child += 1;
        if (!(this.#compare(items[child], last) < 0)) break;
        items[position] = items[child];
        position = child;
      }
      items[position] = last;
    }
    return first;
  }
}

function tripStarts(backAt, trips, closing) {
  const boats = new PriorityQueue((a, b) => a - b);
  for (const minute of backAt) boats.push(minute);
  return trips.map((minutes) => {
    const start = boats.size ? boats.peek() : Infinity;
    if (start + minutes > closing) return null;
    boats.pop();
    boats.push(start + minutes);
    return start;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const sorted = [...people].sort((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  const crew = new PriorityQueue((a, b) => b - a);
  let points = 0;
  let lowest = 1e10;
  for (const { skill, lowestFee } of sorted) {
    crew.push(skill);
    points += skill;
    if (crew.size > count) points -= crew.pop();
    if (crew.size === count) lowest = Math.min(lowest, (points * lowestFee) / skill);
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
