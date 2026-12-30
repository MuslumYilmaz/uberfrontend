// Wrong: remembers an answer under one text, and the signs between the names can be in a name too
// Fails: gives a new answer for every call, also when the lines have changed
const answers = new Map();

function linesToTake(lines, from, to) {
  const network = lines.map(({ name, islands }) => `${name}:${islands.join('|')}`).join(';');
  const key = `${network}#${from}>${to}`;
  if (!answers.has(key)) {
    answers.set(key, search(lines, from, to));
  }
  const answer = answers.get(key);
  return answer && [...answer];
}

function search(lines, from, to) {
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
  for (let boat = lastBoat.get(to); boat; boat = lastBoat.get(boat.boardedAt)) {
    names.unshift(boat.name);
  }
  return names;
}

function lowestWay(heights, from, to) {
  const neighbours = ([row, column]) => [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]];
  const stepsWithin = (limit) => {
    if (heights[from[0]][from[1]] > limit) return -1;
    const steps = heights.map((row) => row.map(() => -1));
    steps[from[0]][from[1]] = 0;
    const queue = [from];
    for (const place of queue) {
      for (const [row, column] of neighbours(place)) {
        if (steps[row]?.[column] === -1 && heights[row][column] <= limit) {
          steps[row][column] = steps[place[0]][place[1]] + 1;
          queue.push([row, column]);
        }
      }
    }
    return steps[to[0]][to[1]];
  };
  let low = -400;
  let high = 9000;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (stepsWithin(middle) === -1) low = middle + 1;
    else high = middle;
  }
  return { highest: low, steps: stepsWithin(low) };
}

const travel = { linesToTake, lowestWay };
export default travel;
