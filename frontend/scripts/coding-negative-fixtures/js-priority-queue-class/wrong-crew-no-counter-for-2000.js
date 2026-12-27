// Wrong: There is a counter for every number of skill points from 0 to 1,999, and none for 2,000.
// Fails: works with 2,000 skill points and with a total above 4 billion
class PriorityQueue {
  // A binary heap in an array. The item at position p has its children at 2p + 1 and 2p + 2,
  // and no child comes out before its parent.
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
    this.#items.push(item);
    let position = this.#items.length - 1;
    while (position > 0) {
      const parent = Math.floor((position - 1) / 2);
      if (!this.#isBefore(position, parent)) {
        return;
      }
      this.#swap(position, parent);
      position = parent;
    }
  }

  pop() {
    const first = this.#items[0];
    const last = this.#items.pop();
    if (this.#items.length > 0) {
      this.#items[0] = last;
      this.#moveDown();
    }
    return first;
  }

  // Moves the top item down until neither of its children comes out before it.
  #moveDown() {
    let position = 0;
    while (true) {
      const left = 2 * position + 1;
      const right = left + 1;
      let next = position;
      if (left < this.#items.length && this.#isBefore(left, next)) {
        next = left;
      }
      if (right < this.#items.length && this.#isBefore(right, next)) {
        next = right;
      }
      if (next === position) {
        return;
      }
      this.#swap(position, next);
      position = next;
    }
  }

  #isBefore(a, b) {
    return this.#compare(this.#items[a], this.#items[b]) < 0;
  }

  #swap(a, b) {
    [this.#items[a], this.#items[b]] = [this.#items[b], this.#items[a]];
  }
}

function tripStarts(backAt, trips, closing) {
  const boatsAt = Array(closing + 1).fill(0); // boatsAt[n]: how many boats are back at minute n
  for (const minute of backAt) {
    if (minute <= closing) {
      boatsAt[minute] += 1;
    }
  }

  let now = 0; // Nobody starts earlier than the visitor before them.
  return trips.map((minutes) => {
    while (now < closing && boatsAt[now] === 0) {
      now += 1;
    }
    const end = now + minutes;
    if (end > closing) {
      return null;
    }
    boatsAt[now] -= 1;
    boatsAt[end] += 1;
    return now;
  });
}

function cheapestCrew(people, count) {
  const rateOf = ({ skill, lowestFee }) => lowestFee / skill;
  const byRate = [...people].sort((a, b) => rateOf(a) - rateOf(b));

  const crew = new Int32Array(2000); // crew[n]: how many people in the crew have n skill points
  let most = 0;
  let size = 0;
  let points = 0;
  let lowest = null;
  for (const person of byRate) {
    crew[person.skill] += 1;
    most = Math.max(most, Math.min(person.skill, crew.length - 1));
    size += 1;
    points += person.skill;
    if (size > count) {
      while (crew[most] === 0) {
        most -= 1;
      }
      crew[most] -= 1;
      size -= 1;
      points -= most;
    }
    if (size === count) {
      const total = points * rateOf(person);
      if (lowest === null || total < lowest) {
        lowest = total;
      }
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
