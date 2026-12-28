// Wrong: Every item is compared only with the first one that was ever pushed, and the size of that number decides the order.
// Fails: looks only at the sign of the number from compare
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
    return this.#items[0]?.item;
  }

  push(item) {
    this.#first ??= { item };
    const place = this.#compare(item, this.#first.item);
    let low = 0;
    let high = this.#items.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (this.#items[middle].place <= place) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    this.#items.splice(low, 0, { item, place });
  }

  pop() {
    return this.#items.shift()?.item;
  }

  #first;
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
