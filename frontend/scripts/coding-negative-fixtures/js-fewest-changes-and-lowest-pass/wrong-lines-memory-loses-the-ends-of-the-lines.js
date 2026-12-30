// Wrong: remembers an answer under one text of all lines, and this text does not say where a line ends
// Fails: gives a new answer for every call, also when the lines have changed
const memo = new Map();

function linesToTake(lines, from, to) {
  const key = JSON.stringify([lines.map((line) => [line.name, line.islands]).join(), from, to]);
  if (!memo.has(key)) memo.set(key, search(lines, from, to));
  const result = memo.get(key);
  return result && [...result];
}

function search(lines, from, to) {
  if (from === to) return [];
  const visits = new Map();
  lines.forEach(({ islands }, line) => islands.forEach((island, place) => {
    if (!visits.has(island)) visits.set(island, []);
    visits.get(island).push([line, place]);
  }));
  const back = new Map([[from, null]]);
  const known = lines.map(({ islands }) => islands.length);
  const queue = [from];
  for (const island of queue) {
    for (const [line, place] of visits.get(island) || []) {
      const { name, islands } = lines[line];
      for (let next = place + 1; next < known[line]; next += 1) {
        if (!back.has(islands[next])) {
          back.set(islands[next], [island, name]);
          queue.push(islands[next]);
        }
      }
      known[line] = Math.min(known[line], place);
    }
  }
  if (!back.has(to)) return null;
  const names = [];
  for (let entry = back.get(to); entry; entry = back.get(entry[0])) names.unshift(entry[1]);
  return names;
}

function lowestWay(heights, from, to) {
  const stepsUnder = (limit) => {
    if (heights[from[0]][from[1]] > limit) return -1;
    const distance = heights.map((row) => row.map(() => -1));
    distance[from[0]][from[1]] = 0;
    const queue = [from];
    for (const [r, c] of queue) {
      for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (distance[y]?.[x] === -1 && heights[y][x] <= limit) {
          distance[y][x] = distance[r][c] + 1;
          queue.push([y, x]);
        }
      }
    }
    return distance[to[0]][to[1]];
  };
  let low = -400;
  let high = 9000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (stepsUnder(middle) === -1) low = middle + 1;
    else high = middle;
  }
  return { highest: low, steps: stepsUnder(low) };
}

const travel = { linesToTake, lowestWay };
export default travel;
