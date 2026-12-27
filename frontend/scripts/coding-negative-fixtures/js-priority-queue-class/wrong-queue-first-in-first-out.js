// Wrong: The queue gives the items back in the order in which they were pushed.
// Fails: takes the items out in the order that compare gives
// Fails: gives the same result for every order in which six items arrive
// Fails: orders objects by any rule
// Fails: looks only at the sign of the number from compare
// Fails: shows the next item with peek and leaves it in the queue
// Fails: can be filled again after the last item is out
// Fails: returns every one of several equal items
// Fails: takes 0, an empty text, false, null and arrays as items
// Fails: returns the pushed objects themselves and does not change them
// Fails: keeps two queues apart
// Fails: agrees with a plain list in a long mix of pushes and pops
// Fails: calls compare at most 200,000 times for 2,000 pushes, peeks and pops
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
    this.#items.push(item);
  }

  pop() {
    return this.#items.shift();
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
