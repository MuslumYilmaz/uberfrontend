// Wrong: remembers an answer under one text, with signs between the names that a name can have too
// Fails: gives a new answer for every call, also when the lines have changed
const cache = new Map();

function linesToTake(lines, from, to) {
  const key = `${from}\n${to}\n` + lines.map(({ name, islands }) => `${name}:${islands.join(',')}`).join(';');
  if (!cache.has(key)) cache.set(key, search(lines, from, to));
  const result = cache.get(key);
  return result && [...result];
}

function search(lines, from, to) {
  const boats = new Map([[from, []]]);
  while (!boats.has(to)) {
    const found = new Map();
    for (const { name, islands } of lines) {
      let way = null;
      for (const island of islands) {
        if (way !== null && !boats.has(island)) found.set(island, [way, name]);
        if (way === null && boats.has(island)) way = boats.get(island);
      }
    }
    if (found.size === 0) return null;
    for (const [island, [way, name]] of found) boats.set(island, [...way, name]);
  }
  return boats.get(to);
}

const around = (row, column) => [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]];

function stepsWithin(heights, from, to, limit) {
  if (heights[from[0]][from[1]] > limit) return -1;
  const steps = heights.map((row) => row.map(() => -1));
  steps[from[0]][from[1]] = 0;
  const queue = [from];
  for (const [row, column] of queue) {
    for (const [r, c] of around(row, column)) {
      if (steps[r]?.[c] === -1 && heights[r][c] <= limit) {
        steps[r][c] = steps[row][column] + 1;
        queue.push([r, c]);
      }
    }
  }
  return steps[to[0]][to[1]];
}

function lowestWay(heights, from, to) {
  const levels = [...new Set(heights.flat())].sort((a, b) => a - b);
  let low = 0;
  let high = levels.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (stepsWithin(heights, from, to, levels[middle]) === -1) low = middle + 1;
    else high = middle;
  }
  return { highest: levels[low], steps: stepsWithin(heights, from, to, levels[low]) };
}

const travel = { linesToTake, lowestWay };
export default travel;
