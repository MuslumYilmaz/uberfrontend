// Right: improves the number of boats until nothing changes, and joins fields from low to high into groups
const linesToTake = (lines, from, to) => {
  const best = new Map([[from, { boats: 0, names: () => [] }]]);
  const boatsTo = (island) => best.get(island)?.boats ?? Infinity;
  for (let changed = true; changed;) {
    changed = false;
    lines.forEach(({ name, islands }) => {
      let board = islands[0];
      islands.forEach((island) => {
        if (boatsTo(island) > boatsTo(board) + 1) {
          const before = best.get(board);
          best.set(island, { boats: before.boats + 1, names: () => [...before.names(), name] });
          changed = true;
        }
        if (boatsTo(island) < boatsTo(board)) board = island;
      });
    });
  }
  return best.get(to)?.names() ?? null;
};

class Groups {
  constructor(size) {
    this.leader = Array.from({ length: size }, (_, field) => field);
  }

  leaderOf(field) {
    let leader = field;
    while (this.leader[leader] !== leader) leader = this.leader[leader];
    while (this.leader[field] !== leader) [this.leader[field], field] = [leader, this.leader[field]];
    return leader;
  }

  join(one, other) {
    this.leader[this.leaderOf(one)] = this.leaderOf(other);
  }
}

const lowestWay = (heights, [startRow, startColumn], [endRow, endColumn]) => {
  const columns = heights[0].length;
  const fields = heights.flatMap((row, r) => row.map((height, c) => ({ height, r, c, at: r * columns + c })));
  const near = ({ r, c, at }) => [r > 0 && at - columns, r < heights.length - 1 && at + columns, c > 0 && at - 1, c < columns - 1 && at + 1]
    .filter((next) => next !== false);
  const start = startRow * columns + startColumn;
  const end = endRow * columns + endColumn;
  const groups = new Groups(fields.length);
  const open = new Set();
  let highest;
  for (const field of [...fields].sort((a, b) => a.height - b.height)) {
    open.add(field.at);
    near(field).filter((next) => open.has(next)).forEach((next) => groups.join(field.at, next));
    highest = field.height;
    if (open.has(start) && open.has(end) && groups.leaderOf(start) === groups.leaderOf(end)) break;
  }
  const steps = new Map([[start, 0]]);
  for (const [at, count] of steps) {
    if (at === end) break;
    for (const next of near(fields[at])) {
      if (!steps.has(next) && fields[next].height <= highest) steps.set(next, count + 1);
    }
  }
  return { highest, steps: steps.get(end) };
};

const travel = { linesToTake, lowestWay };
export default travel;
