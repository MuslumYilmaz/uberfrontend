// Wrong: sorts one search by the highest field and then by steps, and drops a way that is higher but shorter
// Fails: works on maps with several high fields
// Fails: finds the best of all ways on 200 small maps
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
  const done = new Set();
  const open = new LowestFirst();
  // One number for both: the highest field counts first, and then the steps.
  const add = (highest, steps, row, column) => open.push({ height: highest * 100000 + steps, highest, steps, row, column });
  add(heights[from[0]][from[1]], 0, ...from);
  while (true) {
    const { highest, steps, row, column } = open.pop();
    if (row === to[0] && column === to[1]) return { highest, steps };
    if (done.has(row * 100 + column)) continue;
    done.add(row * 100 + column);
    for (const [nextRow, nextColumn] of [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]) {
      const height = heights[nextRow]?.[nextColumn];
      if (height === undefined || done.has(nextRow * 100 + nextColumn)) continue;
      add(Math.max(highest, height), steps + 1, nextRow, nextColumn);
    }
  }
}

const travel = { linesToTake, lowestWay };
export default travel;
