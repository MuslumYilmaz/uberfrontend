// Wrong: The queue is a sorted list. A new item is moved one place at a time, from the place of the last item to its own place. That needs too many calls of compare.
// Fails: calls compare at most 200,000 times for 2,000 pushes, peeks and pops
class PriorityQueue {
  #items = []; // the next item is first
  #compare;
  #last = 0;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#items.length;
  }

  push(item) {
    const items = this.#items;
    let i = Math.min(this.#last, items.length);
    while (i < items.length && this.#compare(item, items[i]) > 0) i += 1;
    while (i > 0 && this.#compare(item, items[i - 1]) < 0) i -= 1;
    items.splice(i, 0, item);
    this.#last = i;
  }

  peek() {
    return this.#items[0];
  }

  pop() {
    if (this.#last > 0) this.#last -= 1;
    return this.#items.shift();
  }
}

function tripStarts(backAt, trips, closing) {
  const boatsAt = Array(closing + 1).fill(0);
  for (const minute of backAt) {
    if (minute <= closing) boatsAt[minute] += 1;
  }
  let now = 0;
  return trips.map((minutes) => {
    while (now < closing && boatsAt[now] === 0) now += 1;
    const end = now + minutes;
    if (end > closing || boatsAt[now] === 0) return null;
    boatsAt[now] -= 1;
    boatsAt[end] += 1;
    return now;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const bySkill = people
    .map(({ skill, lowestFee }) => ({ skill, rate: lowestFee / skill, inCrew: false, gone: false }))
    .sort((a, b) => a.skill - b.skill);
  const byRate = [...bySkill].sort((a, b) => b.rate - a.rate);
  let points = 0;
  for (const person of bySkill.slice(0, count)) {
    person.inCrew = true;
    points += person.skill;
  }
  let lowest = Infinity;
  let next = count;
  for (const person of byRate) {
    lowest = Math.min(lowest, points * person.rate);
    person.gone = true;
    if (person.inCrew) {
      while (next < bySkill.length && bySkill[next].gone) next += 1;
      if (next === bySkill.length) break;
      bySkill[next].inCrew = true;
      points += bySkill[next].skill - person.skill;
      next += 1;
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
