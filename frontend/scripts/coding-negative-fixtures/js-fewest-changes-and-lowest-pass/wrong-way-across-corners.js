// Wrong: goes across corners too
// Fails: keeps the highest field of the way as low as possible
// Fails: takes the fewest steps among the ways with the same highest field
// Fails: works on maps with several high fields
// Fails: counts the first and the last field of the way too
// Fails: goes in all four directions, but never across a corner
// Fails: works when many fields have the same height
// Fails: works with heights below 0 and with the height 0
// Fails: works with the lowest and the highest possible height
// Fails: compares heights as numbers
// Fails: works on maps with more rows than columns and with more columns than rows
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

function fewestSteps(heights, from, to, limit) {
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  const queue = [[...from, 0]];
  for (const [row, column, steps] of queue) {
    if (row === to[0] && column === to[1]) return steps;
    for (const [down, right] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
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

const travel = { linesToTake, lowestWay };
export default travel;
