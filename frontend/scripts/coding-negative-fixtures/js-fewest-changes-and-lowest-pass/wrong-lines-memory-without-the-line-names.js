// Wrong: remembers an answer for the same islands, but not that a line can have another name in the next call
// Fails: gives a new answer for every call, also when the lines have changed
const cache = new Map();

function search(lines, from, to) {
  const came = new Map([[from, null]]);
  while (!came.has(to)) {
    const found = new Map();
    for (const { name, islands } of lines) {
      let at = null;
      for (const island of islands) {
        if (at === null) {
          if (came.has(island)) at = island;
        } else if (!came.has(island)) {
          found.set(island, { name, at });
        }
      }
    }
    if (found.size === 0) return null;
    for (const [island, step] of found) came.set(island, step);
  }
  const names = [];
  for (let step = came.get(to); step; step = came.get(step.at)) names.unshift(step.name);
  return names;
}

function linesToTake(lines, from, to) {
  const key = JSON.stringify([lines.map((line) => line.islands), from, to]);
  if (!cache.has(key)) cache.set(key, search(lines, from, to));
  const result = cache.get(key);
  return result && [...result];
}

function lowestWay(heights, from, to) {
  const bfs = (limit) => {
    if (heights[from[0]][from[1]] > limit) return null;
    const distance = heights.map((row) => row.map(() => -1));
    distance[from[0]][from[1]] = 0;
    const queue = [from];
    for (const [r, c] of queue) {
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (heights[y]?.[x] <= limit && distance[y][x] === -1) {
          distance[y][x] = distance[r][c] + 1;
          queue.push([y, x]);
        }
      }
    }
    const steps = distance[to[0]][to[1]];
    return steps === -1 ? null : steps;
  };
  let low = -400;
  let high = 9000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (bfs(middle) === null) low = middle + 1;
    else high = middle;
  }
  return { highest: low, steps: bfs(low) };
}

const travel = { linesToTake, lowestWay };
export default travel;
