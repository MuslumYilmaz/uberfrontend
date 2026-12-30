// Wrong: stores the answer for a map and two fields, although the map can change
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

const answers = new WeakMap();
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

function findWay(heights, from, to) {
  const levels = [...new Set(heights.flat())].sort((a, b) => a - b);
  let low = 0;
  let high = levels.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (heights[from[0]][from[1]] <= levels[middle] && fewestSteps(heights, from, to, levels[middle]) !== null) high = middle;
    else low = middle + 1;
  }
  return { highest: levels[low], steps: fewestSteps(heights, from, to, levels[low]) };
}
function lowestWay(heights, from, to) {
  if (!answers.has(heights)) answers.set(heights, {});
  return (answers.get(heights)[`${from} ${to}`] ??= findWay(heights, from, to));
}

const travel = { linesToTake, lowestWay };
export default travel;
