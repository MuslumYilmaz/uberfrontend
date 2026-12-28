// Wrong: Every boat is taken as if it were there at minute 0.
// Fails: gives every visitor the boat that is back first
// Fails: lets one boat go out again and again
// Fails: gives no boat for a trip that ends after closing time
// Fails: goes on with the next visitor when somebody gets no boat
// Fails: works without boats, without visitors and with boats that are back too late
// Fails: finds the start minutes for a long line of visitors
// Fails: tripStarts gives the right minutes in time when the boats are back at mixed times
// Fails: tripStarts gives the right minutes in time when all boats are back at the same minute
// Fails: tripStarts gives the right minutes in time when one boat is back long before the others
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
  const boats = new PriorityQueue((a, b) => a - b); // when each boat is back, the earliest first
  for (const minute of backAt) {
    boats.push(0);
  }

  return trips.map((minutes) => {
    const start = boats.peek() ?? Infinity; // Without a boat, no trip can end in time.
    const end = start + minutes;
    if (end > closing) {
      return null; // The boat stays for the next visitor.
    }
    boats.pop();
    boats.push(end);
    return start;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) {
    return null;
  }
  const bySkill = people
    .map(({ skill, lowestFee }) => ({ skill, rate: lowestFee / skill, inCrew: false, gone: false }))
    .sort((a, b) => a.skill - b.skill);
  const byRate = [...bySkill].sort((a, b) => b.rate - a.rate);

  // The first crew: the people with the fewest skill points.
  let points = 0;
  for (const person of bySkill.slice(0, count)) {
    person.inCrew = true;
    points += person.skill;
  }

  let lowest = Infinity;
  let next = count; // the position in bySkill of the next person who can join
  for (const person of byRate) {
    // Everybody with a higher rate is gone, so this rate is enough for the whole crew.
    lowest = Math.min(lowest, points * person.rate);

    // A lower rate is only possible without this person.
    person.gone = true;
    if (person.inCrew) {
      while (next < bySkill.length && bySkill[next].gone) {
        next += 1;
      }
      if (next === bySkill.length) {
        break; // Nobody is left to take the place.
      }
      bySkill[next].inCrew = true;
      points += bySkill[next].skill - person.skill;
      next += 1;
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
