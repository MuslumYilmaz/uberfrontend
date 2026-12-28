// Wrong: push writes a symbol on every object. Loops and Object.keys do not show it, but the object has changed
// Fails: returns the pushed objects themselves and does not change them
const PLACE = Symbol('place');

class PriorityQueue {
  #items = [];
  #compare;
  #pushed = 0;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#items.length;
  }

  peek() {
    return this.#items[0];
  }

  #order(a, b) {
    return this.#compare(a, b) || (a?.[PLACE] ?? 0) - (b?.[PLACE] ?? 0);
  }

  push(item) {
    if (item !== null && typeof item === 'object' && Object.isExtensible(item)) {
      this.#pushed += 1;
      Object.defineProperty(item, PLACE, { value: this.#pushed, writable: true, configurable: true });
    }
    const a = this.#items;
    let i = a.length;
    a.push(item);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.#order(item, a[up]) >= 0) break;
      a[i] = a[up];
      i = up;
    }
    a[i] = item;
  }

  pop() {
    const a = this.#items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length === 0) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= a.length) break;
      if (c + 1 < a.length && this.#order(a[c + 1], a[c]) < 0) c += 1;
      if (this.#order(a[c], last) >= 0) break;
      a[i] = a[c];
      i = c;
    }
    a[i] = last;
    return top;
  }
}

function tripStarts(backAt, trips, closing) {
  const boats = new PriorityQueue((a, b) => a - b);
  for (const minute of backAt) boats.push(minute);
  return trips.map((length) => {
    const start = boats.peek() ?? Infinity;
    if (start + length > closing) return null;
    boats.pop();
    boats.push(start + length);
    return start;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const order = [...people].sort((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  const crew = new PriorityQueue((a, b) => b - a);
  let points = 0;
  let best = Infinity;
  for (const { skill, lowestFee } of order) {
    crew.push(skill);
    points += skill;
    if (crew.size > count) points -= crew.pop();
    if (crew.size === count) best = Math.min(best, points * (lowestFee / skill));
  }
  return best;
}

export default { PriorityQueue, tripStarts, cheapestCrew };
