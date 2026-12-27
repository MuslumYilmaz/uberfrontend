// Wrong: the people are sorted by a rate with only six decimals, so two close rates can change places
// Fails: does not round the rate or the total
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
    const a = this.#items;
    let i = a.length;
    a.push(item);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.#compare(item, a[up]) >= 0) break;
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
      if (c + 1 < a.length && this.#compare(a[c + 1], a[c]) < 0) c += 1;
      if (this.#compare(a[c], last) >= 0) break;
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
  const key = (p) => Number((p.lowestFee / p.skill).toFixed(6));
  const order = [...people].sort((a, b) => key(a) - key(b));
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
