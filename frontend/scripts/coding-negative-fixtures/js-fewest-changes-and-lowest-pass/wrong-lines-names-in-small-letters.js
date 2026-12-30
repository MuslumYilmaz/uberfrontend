// Wrong: changes the names of the islands to small letters and cuts off spaces, so two islands can become one
// Fails: works with any text as a name
function linesToTake(givenLines, givenFrom, givenTo) {
  const tidy = (island) => island.trim().toLowerCase();
  const lines = givenLines.map(({ name, islands }) => ({ name, islands: islands.map(tidy) }));
  const [from, to] = [tidy(givenFrom), tidy(givenTo)];
  if (from === to) {
    return [];
  }

  const visits = new Map(); // island -> every place where it stands in a line
  lines.forEach(({ islands }, line) => {
    islands.forEach((island, place) => {
      if (!visits.has(island)) {
        visits.set(island, []);
      }
      visits.get(island).push({ line, place });
    });
  });

  const lastBoat = new Map([[from, null]]); // island -> the last boat on the best way there
  const knownFrom = lines.map(({ islands }) => islands.length); // line -> all islands from this place on are reached
  const queue = [from];
  for (const island of queue) { // The queue grows while the loop runs.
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
      return namesUntil(to, lastBoat);
    }
  }
  return null;
}

// Goes back from an island to the start and collects the names of the lines.
function namesUntil(island, lastBoat) {
  const names = [];
  for (let boat = lastBoat.get(island); boat; boat = lastBoat.get(boat.boardedAt)) {
    names.unshift(boat.name);
  }
  return names;
}

function lowestWay(heights, from, to) {
  const levels = [...new Set(heights.flat())].sort((a, b) => a - b);

  // Find the lowest level at which there is a way.
  let low = 0;
  let high = levels.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (fewestSteps(heights, from, to, levels[middle]) === null) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return { highest: levels[low], steps: fewestSteps(heights, from, to, levels[low]) };
}

// Returns the fewest steps from one field to the other on fields that are not higher than limit.
// Returns null when there is no such way.
function fewestSteps(heights, from, to, limit) {
  const [startRow, startColumn] = from;
  if (heights[startRow][startColumn] > limit) {
    return null;
  }

  const seen = heights.map((row) => row.map(() => false));
  seen[startRow][startColumn] = true;
  let fields = [from]; // all fields that are exactly this many steps away
  for (let steps = 0; fields.length > 0; steps += 1) {
    const nextFields = [];
    for (const [row, column] of fields) {
      if (row === to[0] && column === to[1]) {
        return steps;
      }
      const neighbours = [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]];
      for (const [nextRow, nextColumn] of neighbours) {
        // Outside the map, the height is undefined, and undefined <= limit is false.
        if (heights[nextRow]?.[nextColumn] <= limit && !seen[nextRow][nextColumn]) {
          seen[nextRow][nextColumn] = true;
          nextFields.push([nextRow, nextColumn]);
        }
      }
    }
    fields = nextFields;
  }
  return null;
}

const travel = { linesToTake, lowestWay };
export default travel;
