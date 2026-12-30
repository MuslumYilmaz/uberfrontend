// Wrong: is only too slow: finds a way, sets the limit just below its highest field, and begins again
// Fails: lowestWay is fast when the best way is very long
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
function wayBelow(heights, from, to, limit) {
  if (heights[from[0]][from[1]] > limit) return null;
  const cameFrom = new Map([[keyOf(from), null]]);
  const queue = [from];
  for (const place of queue) {
    if (keyOf(place) === keyOf(to)) break;
    for (const [down, right] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = [place[0] + down, place[1] + right];
      if (!(heights[next[0]]?.[next[1]] <= limit) || cameFrom.has(keyOf(next))) continue;
      cameFrom.set(keyOf(next), place);
      queue.push(next);
    }
  }
  if (!cameFrom.has(keyOf(to))) return null;
  const way = [];
  for (let place = to; place; place = cameFrom.get(keyOf(place))) way.push(heights[place[0]][place[1]]);
  return { highest: Math.max(...way), steps: way.length - 1 };
}
function lowestWay(heights, from, to) {
  let best = wayBelow(heights, from, to, Infinity);
  let better = best;
  while (better) {
    best = better;
    better = wayBelow(heights, from, to, best.highest - 1);
  }
  return best;
}

const travel = { linesToTake, lowestWay };
export default travel;
