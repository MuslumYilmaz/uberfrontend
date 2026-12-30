// Wrong: counts the steps only over the fields that the search for the height has seen
// Fails: finds the best way on 40 larger maps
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

function fewestSteps(heights, from, to, limit) {
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  const queue = [[...from, 0]];
  for (const [row, column, steps] of queue) {
    if (row === to[0] && column === to[1]) return steps;
    for (const [down, right] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = [row + down, column + right];
      if (heights[next[0]]?.[next[1]] <= limit && !seen[next[0]][next[1]]) {
        seen[next[0]][next[1]] = true;
        queue.push([...next, steps + 1]);
      }
    }
  }
  return null;
}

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
  const known = heights.map((row) => row.map(() => Infinity));
  const open = new LowestFirst();
  const add = (row, column) => {
    known[row][column] = heights[row][column];
    open.push({ height: heights[row][column], row, column });
  };
  add(...from);
  let highest = -Infinity;
  while (true) {
    const { height, row, column } = open.pop();
    highest = Math.max(highest, height);
    if (row === to[0] && column === to[1]) return { highest, steps: fewestSteps(known, from, to, highest) };
    for (const next of [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]) {
      if (known[next[0]]?.[next[1]] === Infinity) add(...next);
    }
  }
}

const travel = { linesToTake, lowestWay };
export default travel;
