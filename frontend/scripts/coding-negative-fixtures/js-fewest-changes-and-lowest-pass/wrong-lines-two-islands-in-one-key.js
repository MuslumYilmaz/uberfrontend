// Wrong: keeps the boat between two islands under both names in one text, so two pairs can have the same key
// Fails: works with any text as a name
function linesToTake(lines, from, to) {
  if (from === to) return [];
  const visits = new Map();
  lines.forEach(({ islands }, line) => {
    islands.forEach((island, place) => {
      if (!visits.has(island)) visits.set(island, []);
      visits.get(island).push({ line, place });
    });
  });
  const previous = new Map([[from, null]]);
  const boatFor = new Map();
  const knownFrom = lines.map(({ islands }) => islands.length);
  const queue = [from];
  for (const island of queue) {
    for (const { line, place } of visits.get(island) ?? []) {
      const { name, islands } = lines[line];
      for (let next = place + 1; next < knownFrom[line]; next += 1) {
        if (!previous.has(islands[next])) {
          previous.set(islands[next], island);
          boatFor.set(`${island} ${islands[next]}`, name);
          queue.push(islands[next]);
        }
      }
      knownFrom[line] = Math.min(knownFrom[line], place);
    }
    if (previous.has(to)) {
      const names = [];
      for (let here = to; here !== from; here = previous.get(here)) {
        names.unshift(boatFor.get(`${previous.get(here)} ${here}`));
      }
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
    const nextFields = [];
    for (const [row, column] of fields) {
      if (row === to[0] && column === to[1]) return steps;
      for (const [r, c] of [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]) {
        if (heights[r]?.[c] <= limit && !seen[r][c]) {
          seen[r][c] = true;
          nextFields.push([r, c]);
        }
      }
    }
    fields = nextFields;
  }
  return null;
}

function lowestWay(heights, from, to) {
  let low = -400;
  let high = 9000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (fewestSteps(heights, from, to, middle) === null) low = middle + 1;
    else high = middle;
  }
  return { highest: low, steps: fewestSteps(heights, from, to, low) };
}

const travel = { linesToTake, lowestWay };
export default travel;