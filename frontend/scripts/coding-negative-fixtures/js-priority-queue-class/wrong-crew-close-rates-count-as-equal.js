// Wrong: Two rates count as equal when they are less than 0.001 apart. Then somebody in the crew can get less than their lowest fee.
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
    return this.#items[this.#items.length - 1];
  }

  pop() {
    return this.#items.pop();
  }

  push(item) {
    let low = 0;
    let high = this.#items.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.#compare(item, this.#items[middle]) < 0) low = middle + 1;
      else high = middle;
    }
    this.#items.splice(low, 0, item);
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
  const rateOf = ({ skill, lowestFee }) => lowestFee / skill;
  const byRate = [...people].sort((a, b) => {
    const difference = rateOf(a) - rateOf(b);
    return Math.abs(difference) < 0.001 ? 0 : difference;
  });

  const withSkill = new Int32Array(2001);
  let most = 0;
  let size = 0;
  let points = 0;
  let lowest = null;
  for (const person of byRate) {
    withSkill[person.skill] += 1;
    size += 1;
    points += person.skill;
    most = Math.max(most, person.skill);
    if (size > count) {
      while (withSkill[most] === 0) most -= 1;
      withSkill[most] -= 1;
      size -= 1;
      points -= most;
    }
    if (size === count) {
      const total = points * rateOf(person);
      if (lowest === null || total < lowest) lowest = total;
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
