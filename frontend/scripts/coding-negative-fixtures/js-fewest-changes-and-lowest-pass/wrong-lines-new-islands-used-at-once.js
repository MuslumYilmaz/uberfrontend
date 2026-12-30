// Wrong: goes on from an island in the same round in which it was found, so a way can have too many boats
// Fails: takes as few boats as possible, also when they visit more islands
// Fails: needs the right number of boats in 400 small groups of islands
// Fails: needs the right number of boats in 50 larger groups of islands
// Fails: gives a new answer for every call, also when the lines have changed
// Fails: linesToTake is fast when many lines go to the same islands
function linesToTake(lines, from, to) {
  const cameBy = new Map([[from, null]]);
  while (!cameBy.has(to)) {
    const before = cameBy.size;
    for (const { name, islands } of lines) {
      const on = islands.findIndex((island) => cameBy.has(island));
      if (on === -1) continue;
      for (const island of islands.slice(on + 1)) if (!cameBy.has(island)) cameBy.set(island, [name, islands[on]]);
    }
    if (cameBy.size === before) return null;
  }
  const names = [];
  for (let boat = cameBy.get(to); boat; boat = cameBy.get(boat[1])) names.unshift(boat[0]);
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
  const highest = lowestHighest(heights, from, to);
  return { highest, steps: fewestSteps(heights, from, to, highest) };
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
