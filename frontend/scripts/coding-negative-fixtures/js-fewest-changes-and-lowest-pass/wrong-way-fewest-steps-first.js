// Wrong: takes the fewest steps first, and only then the lowest highest field
// Fails: keeps the highest field of the way as low as possible
// Fails: works on maps with several high fields
// Fails: goes in all four directions, but never across a corner
// Fails: works when many fields have the same height
// Fails: works with heights below 0 and with the height 0
// Fails: compares heights as numbers
// Fails: finds the best of all ways on 200 small maps
// Fails: finds the best way on 40 larger maps
// Fails: gives a new answer for every call, also when the map has changed
// Fails: lowestWay is fast on a map with 100 rows and 100 columns
// Fails: lowestWay is fast when the best way is very long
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

function lowestWay(heights, from, to) {
  const best = heights.map((row) => row.map(() => null));
  best[from[0]][from[1]] = { highest: heights[from[0]][from[1]], steps: 0 };
  let fields = [from];
  while (fields.length > 0) {
    const next = [];
    for (const [row, column] of fields) {
      const { highest, steps } = best[row][column];
      for (const [r, c] of [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]) {
        const height = heights[r]?.[c];
        if (height === undefined) continue;
        const way = { highest: Math.max(highest, height), steps: steps + 1 };
        if (best[r][c] === null) next.push([r, c]);
        if (best[r][c] === null || (best[r][c].steps === way.steps && way.highest < best[r][c].highest)) best[r][c] = way;
      }
    }
    fields = next;
  }
  return best[to[0]][to[1]];
}

const travel = { linesToTake, lowestWay };
export default travel;
