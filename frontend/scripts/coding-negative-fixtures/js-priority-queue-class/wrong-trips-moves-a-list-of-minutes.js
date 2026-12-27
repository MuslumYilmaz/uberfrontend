// Wrong: the minutes stand in one sorted list, and every trip that ends at a new minute moves a large part of it
// Fails: tripStarts gives the right minutes in time when the boats are back at mixed times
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
  const sorted = Float64Array.from(backAt).sort();
  const minutes = []; // latest first
  const boats = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    if (minutes.length > 0 && minutes[minutes.length - 1] === sorted[i]) {
      boats[boats.length - 1] += 1;
    } else {
      minutes.push(sorted[i]);
      boats.push(1);
    }
  }

  return trips.map((length) => {
    const last = minutes.length - 1;
    const start = last >= 0 ? minutes[last] : Infinity;
    const end = start + length;
    if (end > closing) return null;
    boats[last] -= 1;
    if (boats[last] === 0) {
      minutes.pop();
      boats.pop();
    }
    let low = 0;
    let high = minutes.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (minutes[middle] > end) low = middle + 1;
      else high = middle;
    }
    if (minutes[low] === end) {
      boats[low] += 1;
    } else {
      minutes.splice(low, 0, end);
      boats.splice(low, 0, 1);
    }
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
