// Wrong: stops in front of the last field and does not count its height
// Fails: keeps the highest field of the way as low as possible
// Fails: takes the fewest steps among the ways with the same highest field
// Fails: counts the first and the last field of the way too
// Fails: works with heights below 0 and with the height 0
// Fails: works with the lowest and the highest possible height
// Fails: finds the best of all ways on 200 small maps
// Fails: finds the best way on 40 larger maps
// Fails: gives a new answer for every call, also when the map has changed
function linesToTake(lines, from, to) {
  const lastBoat = new Map([[from, null]]); // island -> the last boat on the best way there
  while (!lastBoat.has(to)) {
    const found = new Map(); // the islands that need exactly one boat more
    for (const { name, islands } of lines) {
      let boardedAt = null;
      for (const island of islands) {
        if (boardedAt === null) {
          if (lastBoat.has(island)) {
            boardedAt = island;
          }
        } else if (!lastBoat.has(island)) {
          found.set(island, { name, boardedAt });
        }
      }
    }
    if (found.size === 0) {
      return null;
    }
    for (const [island, boat] of found) {
      lastBoat.set(island, boat);
    }
  }

  // Go back from the last island to the start and collect the names.
  const names = [];
  for (let boat = lastBoat.get(to); boat; boat = lastBoat.get(boat.boardedAt)) {
    names.unshift(boat.name);
  }
  return names;
}

// A heap of fields. The lowest field comes out first.
class LowestFirst {
  #fields = [];

  push(field) {
    let place = this.#fields.length;
    while (place > 0) {
      const parent = Math.floor((place - 1) / 2);
      if (this.#fields[parent].height <= field.height) {
        break;
      }
      this.#fields[place] = this.#fields[parent];
      place = parent;
    }
    this.#fields[place] = field;
  }

  pop() {
    const first = this.#fields[0];
    const last = this.#fields.pop();
    const size = this.#fields.length;
    if (size > 0) {
      let place = 0;
      while (true) {
        let child = 2 * place + 1;
        if (child + 1 < size && this.#fields[child + 1].height < this.#fields[child].height) {
          child += 1;
        }
        if (child >= size || this.#fields[child].height >= last.height) {
          break;
        }
        this.#fields[place] = this.#fields[child];
        place = child;
      }
      this.#fields[place] = last;
    }
    return first;
  }
}

function lowestWay(heights, from, to) {
  const lower = heights.map((row) => [...row]);
  if (from.join() !== to.join()) lower[to[0]][to[1]] = -Infinity;
  const highest = lowestHighest(lower, from, to);
  return { highest, steps: fewestSteps(lower, from, to, highest) };
}

const neighboursOf = ([row, column]) => [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]];

// Always goes on from the lowest open field, until the last field of the way comes out.
function lowestHighest(heights, from, to) {
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  const open = new LowestFirst();
  open.push({ height: heights[from[0]][from[1]], place: from });
  let highest = -Infinity;
  while (true) {
    const { height, place } = open.pop();
    highest = Math.max(highest, height);
    if (place[0] === to[0] && place[1] === to[1]) {
      return highest;
    }
    for (const [row, column] of neighboursOf(place)) {
      // Outside the map, seen is undefined. So only fields of the map that were not seen before are false.
      if (seen[row]?.[column] === false) {
        seen[row][column] = true;
        open.push({ height: heights[row][column], place: [row, column] });
      }
    }
  }
}

// Goes over all fields that are not higher than highest, one step at a time.
function fewestSteps(heights, from, to, highest) {
  const stepsTo = heights.map((row) => row.map(() => -1)); // -1: not reached yet
  stepsTo[from[0]][from[1]] = 0;
  const queue = [from];
  for (const place of queue) { // The queue grows while the loop runs.
    for (const [row, column] of neighboursOf(place)) {
      if (stepsTo[row]?.[column] === -1 && heights[row][column] <= highest) {
        stepsTo[row][column] = stepsTo[place[0]][place[1]] + 1;
        queue.push([row, column]);
      }
    }
  }
  return stepsTo[to[0]][to[1]];
}

const travel = { linesToTake, lowestWay };
export default travel;
