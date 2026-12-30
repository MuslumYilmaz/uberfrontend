// Wrong: lets the traveller get off only at the last island of a line
// Fails: takes one boat when a line goes from the start to the end
// Fails: changes the boat when no single line goes there
// Fails: takes as few boats as possible, also when they visit more islands
// Fails: never goes back to an earlier island of the same trip
// Fails: ends the trip of a boat at the last island, also when it is the first one again
// Fails: finds ways with three and more boats
// Fails: works when a line visits an island more than once
// Fails: works with any text as a name
// Fails: finds a way with 20 boats
// Fails: needs the right number of boats in 400 small groups of islands
// Fails: needs the right number of boats in 50 larger groups of islands
// Fails: gives a new answer for every call, also when the lines have changed
// Fails: linesToTake is fast when many lines go to the same islands
function linesToTake(lines, from, to) {
  if (from === to) return [];
  const places = new Map();
  lines.forEach(({ islands }, line) => {
    islands.forEach((island, place) => {
      if (!places.has(island)) places.set(island, []);
      places.get(island).push([line, place]);
    });
  });
  const visited = new Set([from]);
  const queue = [{ island: from, names: [] }];
  for (const { island, names } of queue) {
    for (const [line, place] of places.get(island) ?? []) {
      const { name, islands } = lines[line];
      const newNames = [...names, name];
      for (const next of islands.slice(place + 1).slice(-1)) {
        if (next === to) return newNames;
        if (!visited.has(next)) {
          visited.add(next);
          queue.push({ island: next, names: newNames });
        }
      }
    }
  }
  return null;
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
