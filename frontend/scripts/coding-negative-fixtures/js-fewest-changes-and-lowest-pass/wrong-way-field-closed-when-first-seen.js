// Wrong: closes a field as soon as it is first seen in a search by guessed length, so the number of steps can be too high
// Fails: finds the best way on 40 larger maps
function linesToTake(lines, from, to) {
  if (from === to) return [];
  const visits = new Map();
  lines.forEach(({ islands }, line) => {
    islands.forEach((island, place) => {
      if (!visits.has(island)) visits.set(island, []);
      visits.get(island).push({ line, place });
    });
  });
  const lastBoat = new Map([[from, null]]);
  const knownFrom = lines.map(({ islands }) => islands.length);
  const queue = [from];
  for (const island of queue) {
    for (const { line, place } of visits.get(island) ?? []) {
      const { name, islands } = lines[line];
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

function stepsWithin(heights, from, to, limit) {
  if (heights[from[0]][from[1]] > limit) return null;
  const distance = (row, column) => Math.abs(row - to[0]) + Math.abs(column - to[1]);
  const seen = heights.map((row) => row.map(() => false));
  seen[from[0]][from[1]] = true;
  let now = [[from[0], from[1], 0]];
  let later = [];
  while (now.length > 0 || later.length > 0) {
    if (now.length === 0) {
      now = later;
      later = [];
    }
    const [row, column, steps] = now.pop();
    if (row === to[0] && column === to[1]) return steps;
    for (const [r, c] of [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]) {
      if (heights[r]?.[c] <= limit && !seen[r][c]) {
        seen[r][c] = true;
        (distance(r, c) < distance(row, column) ? now : later).push([r, c, steps + 1]);
      }
    }
  }
  return null;
}

function lowestWay(heights, from, to) {
  let low = -400;
  let high = 9000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (stepsWithin(heights, from, to, middle) === null) low = middle + 1;
    else high = middle;
  }
  return { highest: low, steps: stepsWithin(heights, from, to, low) };
}

const travel = { linesToTake, lowestWay };
export default travel;