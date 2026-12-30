// Right: has one list for every height from -400 to 9,000, and every map stays in this range
function linesToTake(lines, from, to) {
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

function lowestWay(heights, from, to) {
  // Heights are whole numbers from -400 to 9,000: one bucket for each.
  const buckets = Array.from({ length: 9401 }, () => []);
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  let level = heights[from[0]][from[1]];
  buckets[level + 400].push(from);
  let done = false;
  while (!done) {
    const bucket = buckets[level + 400];
    for (let i = 0; i < bucket.length && !done; i += 1) {
      const [row, column] = bucket[i];
      if (row === to[0] && column === to[1]) {
        done = true;
        break;
      }
      for (const [r, c] of around(row, column)) {
        if (seen[r]?.[c] === false) {
          seen[r][c] = true;
          buckets[Math.max(level, heights[r][c]) + 400].push([r, c]);
        }
      }
    }
    if (!done) level += 1;
  }

  const steps = heights.map((row) => row.map(() => -1));
  steps[from[0]][from[1]] = 0;
  const queue = [from];
  for (const [row, column] of queue) {
    for (const [r, c] of around(row, column)) {
      if (steps[r]?.[c] === -1 && heights[r][c] <= level) {
        steps[r][c] = steps[row][column] + 1;
        queue.push([r, c]);
      }
    }
  }
  return { highest: level, steps: steps[to[0]][to[1]] };
}

const travel = { linesToTake, lowestWay };
export default travel;
