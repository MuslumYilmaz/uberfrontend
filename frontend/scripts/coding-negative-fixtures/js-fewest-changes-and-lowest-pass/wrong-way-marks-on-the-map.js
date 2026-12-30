// Wrong: copies only the list of rows and then marks visited fields in the rows themselves
// Fails: goes in all four directions, but never across a corner
// Fails: works when many fields have the same height
// Fails: does not change the map or the two fields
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

function lowestWay(heights, from, to) {
  const original = heights.map((row) => [...row]);
  const map = [...heights];
  const open = [[map[from[0]][from[1]], ...from]];
  map[from[0]][from[1]] = null;
  let highest = -Infinity;
  while (true) {
    open.sort((a, b) => b[0] - a[0]);
    const [height, row, column] = open.pop();
    highest = Math.max(highest, height);
    if (row === to[0] && column === to[1]) break;
    for (const [r, c] of [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]) {
      if (map[r]?.[c] === undefined || map[r][c] === null) continue;
      open.push([map[r][c], r, c]);
      map[r][c] = null;
    }
  }
  return { highest, steps: fewestSteps(original, from, to, highest) };
}

const travel = { linesToTake, lowestWay };
export default travel;
