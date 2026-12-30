// Wrong: is only too slow: tries the lowest and the highest height, then the next ones, and so on to the middle
// Fails: lowestWay is fast on a map with 100 rows and 100 columns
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

const keyOf = ([row, column]) => `${row} ${column}`;
function fewestSteps(heights, from, to, limit) {
  const seen = new Set([keyOf(from)]);
  let ring = [from];
  for (let steps = 0; ring.length > 0; steps += 1) {
    if (seen.has(keyOf(to))) return steps;
    const around = ring.flatMap(([row, column]) => [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]]);
    ring = around.filter((next) => {
      if (!(heights[next[0]]?.[next[1]] <= limit) || seen.has(keyOf(next))) return false;
      seen.add(keyOf(next));
      return true;
    });
  }
  return null;
}
function lowestWay(heights, from, to) {
  const levels = [...new Set(heights.flat())].sort((a, b) => a - b);
  const stepsAt = (limit) => (heights[from[0]][from[1]] <= limit ? fewestSteps(heights, from, to, limit) : null);
  let low = 0;
  let high = levels.length - 1;
  let best = { highest: levels[high], steps: stepsAt(levels[high]) };
  while (low < high) {
    const lowSteps = stepsAt(levels[low]);
    if (lowSteps !== null) return { highest: levels[low], steps: lowSteps };
    const highSteps = stepsAt(levels[high - 1]);
    if (highSteps === null) return best;
    best = { highest: levels[high - 1], steps: highSteps };
    low += 1;
    high -= 1;
  }
  return best;
}

const travel = { linesToTake, lowestWay };
export default travel;
