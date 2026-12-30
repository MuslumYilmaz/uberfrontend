// Wrong: halves the numbers from -400 to 9,000, keeps the last result, and never tries 9,000 itself
// Fails: works with the lowest and the highest possible height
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
  let low = -400;
  let high = 9000;
  let best = null;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    const steps = heights[from[0]][from[1]] <= middle ? fewestSteps(heights, from, to, middle) : null;
    if (steps === null) low = middle + 1;
    else {
      best = { highest: middle, steps };
      high = middle;
    }
  }
  return best;
}

const travel = { linesToTake, lowestWay };
export default travel;
