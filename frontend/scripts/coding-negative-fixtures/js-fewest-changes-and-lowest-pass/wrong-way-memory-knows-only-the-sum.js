// Wrong: keeps the results of a map and forgets them only when the sum of the heights is another one
// Fails: gives a new answer for every call, also when the map has changed
function linesToTake(lines, from, to) {
  if (from === to) return [];
  const lastBoat = new Map([[from, null]]);
  while (!lastBoat.has(to)) {
    const found = new Map();
    for (const { name, islands } of lines) {
      let boardedAt = null;
      for (const island of islands) {
        if (boardedAt === null) {
          if (lastBoat.has(island)) boardedAt = island;
        } else if (!lastBoat.has(island)) {
          found.set(island, { name, boardedAt });
        }
      }
    }
    if (found.size === 0) return null;
    for (const [island, boat] of found) lastBoat.set(island, boat);
  }
  const names = [];
  for (let boat = lastBoat.get(to); boat; boat = lastBoat.get(boat.boardedAt)) names.unshift(boat.name);
  return names;
}

function fewestSteps(heights, from, to, limit) {
  if (heights[from[0]][from[1]] > limit) return null;
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  let fields = [from];
  for (let steps = 0; fields.length > 0; steps += 1) {
    const next = [];
    for (const [row, column] of fields) {
      if (row === to[0] && column === to[1]) return steps;
      for (const [r, c] of [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]) {
        if (heights[r]?.[c] <= limit && !seen[r][c]) {
          seen[r][c] = true;
          next.push([r, c]);
        }
      }
    }
    fields = next;
  }
  return null;
}

const cache = new WeakMap();

function lowestWay(heights, from, to) {
  const sum = heights.reduce((total, row) => row.reduce((part, height) => part + height, total), 0);
  if (!cache.has(heights)) cache.set(heights, new Map());
  const results = cache.get(heights);
  const key = `${sum}|${from}|${to}`;
  if (!results.has(key)) {
    const levels = [...new Set(heights.flat())].sort((a, b) => a - b);
    let low = 0;
    let high = levels.length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (fewestSteps(heights, from, to, levels[middle]) === null) low = middle + 1;
      else high = middle;
    }
    results.set(key, { highest: levels[low], steps: fewestSteps(heights, from, to, levels[low]) });
  }
  return { ...results.get(key) };
}

const travel = { linesToTake, lowestWay };
export default travel;