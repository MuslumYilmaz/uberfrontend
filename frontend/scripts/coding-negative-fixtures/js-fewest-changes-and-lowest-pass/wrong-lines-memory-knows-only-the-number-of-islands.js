// Wrong: keeps the lines and reads them again only when the number of islands is another one
// Fails: gives a new answer for every call, also when the lines have changed
const cache = new WeakMap();

function indexOfLines(lines) {
  const size = `${lines.length}:${lines.reduce((sum, line) => sum + line.islands.length, 0)}`;
  const known = cache.get(lines);
  if (known && known.size === size) return known;
  const copy = lines.map(({ name, islands }) => ({ name, islands: [...islands] }));
  const visits = new Map();
  copy.forEach(({ islands }, line) => {
    islands.forEach((island, place) => {
      if (!visits.has(island)) visits.set(island, []);
      visits.get(island).push({ line, place });
    });
  });
  const entry = { size, copy, visits };
  cache.set(lines, entry);
  return entry;
}

function linesToTake(lines, from, to) {
  if (from === to) return [];
  const { copy, visits } = indexOfLines(lines);
  const lastBoat = new Map([[from, null]]);
  const knownFrom = copy.map(({ islands }) => islands.length);
  const queue = [from];
  for (const island of queue) {
    for (const { line, place } of visits.get(island) ?? []) {
      const { name, islands } = copy[line];
      for (let next = place + 1; next < knownFrom[line]; next += 1) {
        if (!lastBoat.has(islands[next])) {
          lastBoat.set(islands[next], { name, boardedAt: island });
          queue.push(islands[next]);
        }
      }
      knownFrom[line] = Math.min(knownFrom[line], place);
    }
    if (lastBoat.has(to)) {
      const names = [];
      for (let boat = lastBoat.get(to); boat; boat = lastBoat.get(boat.boardedAt)) names.unshift(boat.name);
      return names;
    }
  }
  return null;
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

function lowestWay(heights, from, to) {
  const levels = [...new Set(heights.flat())].sort((a, b) => a - b);
  let low = 0;
  let high = levels.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (fewestSteps(heights, from, to, levels[middle]) === null) low = middle + 1;
    else high = middle;
  }
  return { highest: levels[low], steps: fewestSteps(heights, from, to, levels[low]) };
}

const travel = { linesToTake, lowestWay };
export default travel;