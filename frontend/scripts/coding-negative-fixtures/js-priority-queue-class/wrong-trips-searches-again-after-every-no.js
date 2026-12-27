// Wrong: the search for the next minute with a boat starts again for every visitor who gets none
// Fails: tripStarts gives the right minutes in time when all boats are back too late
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
    while (position > 0) {
      const parent = (position - 1) >> 1;
      if (this.#compare(item, items[parent]) >= 0) break;
      items[position] = items[parent];
      position = parent;
    }
    items[position] = item;
  }

  pop() {
    const items = this.#items;
    const first = items[0];
    const last = items.pop();
    if (items.length === 0) return first;
    let position = 0;
    while (2 * position + 1 < items.length) {
      let child = 2 * position + 1;
      if (child + 1 < items.length && this.#compare(items[child + 1], items[child]) < 0) child += 1;
      if (this.#compare(items[child], last) >= 0) break;
      items[position] = items[child];
      position = child;
    }
    items[position] = last;
    return first;
  }
}

function tripStarts(backAt, trips, closing) {
  const boatsAt = Array(closing + 1).fill(0);
  for (const minute of backAt) {
    if (minute <= closing) boatsAt[minute] += 1;
  }

  let now = 0;
  return trips.map((minutes) => {
    const latest = closing - minutes;
    let minute = now;
    while (minute <= latest && boatsAt[minute] === 0) minute += 1;
    if (minute > latest) return null;
    now = minute;
    boatsAt[minute] -= 1;
    boatsAt[minute + minutes] += 1;
    return minute;
  });
}

function cheapestCrew(people, count) {
  const byRate = [...people].sort((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  const crew = new PriorityQueue((a, b) => b - a);
  let points = 0;
  let lowest = null;
  for (const { skill, lowestFee } of byRate) {
    crew.push(skill);
    points += skill;
    if (crew.size > count) points -= crew.pop();
    if (crew.size === count) {
      const total = (points * lowestFee) / skill;
      if (lowest === null || total < lowest) lowest = total;
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
