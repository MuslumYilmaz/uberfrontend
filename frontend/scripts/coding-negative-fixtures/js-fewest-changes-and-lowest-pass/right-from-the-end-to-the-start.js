// Right: searches the boats from the end to the start, and lifts the limit for the heights only when the search gets stuck
function linesToTake(lines, from, to) {
  // For every island with a way to the end: the next line, and where to get off.
  const plan = new Map([[to, null]]);
  let grows = true;
  while (grows && !plan.has(from)) {
    const added = [];
    for (const { name, islands } of lines) {
      let getOff = null;
      for (let place = islands.length - 1; place >= 0; place -= 1) {
        const island = islands[place];
        if (getOff === null) getOff = plan.has(island) ? island : null;
        else if (!plan.has(island)) added.push([island, { name, getOff }]);
      }
    }
    grows = added.length > 0;
    for (const [island, next] of added) plan.set(island, next);
  }
  if (!plan.has(from)) return null;
  const names = [];
  for (let next = plan.get(from); next !== null; next = plan.get(next.getOff)) names.push(next.name);
  return names;
}

function around(heights, field) {
  const columns = heights[0].length;
  const column = field % columns;
  const fields = [field - columns, field + columns];
  if (column > 0) fields.push(field - 1);
  if (column < columns - 1) fields.push(field + 1);
  return fields.filter((next) => next >= 0 && next < heights.length * columns);
}

function lowestWay(heights, from, to) {
  const columns = heights[0].length;
  const all = heights.flat();
  const [start, end] = [from, to].map(([row, column]) => row * columns + column);
  let highest = Math.max(all[start], all[end]);
  const known = new Set([start]);
  const tooHigh = new Set();
  let edge = [start];
  while (true) {
    while (edge.length > 0) {
      for (const next of around(heights, edge.pop())) {
        if (known.has(next)) continue;
        if (all[next] > highest) {
          tooHigh.add(next);
        } else {
          known.add(next);
          edge.push(next);
        }
      }
    }
    if (known.has(end)) break;
    highest = Math.min(...[...tooHigh].map((field) => all[field]));
    edge = [...tooHigh].filter((field) => all[field] <= highest);
    edge.forEach((field) => {
      tooHigh.delete(field);
      known.add(field);
    });
  }
  let steps = 0;
  const reached = new Set([end]);
  let ring = [end];
  while (!reached.has(start)) {
    steps += 1;
    const nextRing = [];
    for (const field of ring) {
      for (const next of around(heights, field)) {
        if (all[next] > highest || reached.has(next)) continue;
        reached.add(next);
        nextRing.push(next);
      }
    }
    ring = nextRing;
  }
  return { highest, steps };
}

const travel = { linesToTake, lowestWay };
export default travel;
