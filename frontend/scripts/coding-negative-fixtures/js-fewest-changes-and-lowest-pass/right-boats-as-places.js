// Right: searches over islands and over single visits of the lines, where only getting on costs a boat; halves the numbers from -400 to 9,000
function linesToTake(lines, from, to) {
  const visits = new Map();
  for (const line of lines) {
    line.islands.forEach((island, place) => {
      const list = visits.get(island) ?? [];
      list.push({ line, place });
      visits.set(island, list);
    });
  }
  const onBoard = new Map(lines.map((line) => [line, new Array(line.islands.length).fill(false)]));
  const onLand = new Map();
  let now = [{ island: from, way: null }];
  while (now.length > 0) {
    const later = [];
    for (const { island, way } of now) {
      if (onLand.has(island)) continue;
      onLand.set(island, way);
      if (island === to) {
        const names = [];
        for (let step = way; step; step = step.before) names.push(step.name);
        return names.reverse();
      }
      for (const { line, place } of visits.get(island) ?? []) {
        const boat = onBoard.get(line);
        const wayOn = { name: line.name, before: way };
        for (let at = place + 1; at < boat.length && !boat[at]; at += 1) {
          boat[at] = true;
          later.push({ island: line.islands[at], way: wayOn });
        }
      }
    }
    now = later;
  }
  return null;
}

function lowestWay(heights, from, to) {
  const key = (row, column) => row * 1000 + column;
  const walk = (limit) => {
    if (heights[from[0]][from[1]] > limit) return -1;
    const waiting = [{ row: from[0], column: from[1], steps: 0 }];
    const seen = new Set([key(...from)]);
    for (let i = 0; i < waiting.length; i += 1) {
      const { row, column, steps } = waiting[i];
      if (key(row, column) === key(...to)) return steps;
      for (let turn = 0; turn < 4; turn += 1) {
        const nextRow = row + [0, 1, 0, -1][turn];
        const nextColumn = column + [1, 0, -1, 0][turn];
        if (nextRow < 0 || nextRow >= heights.length || nextColumn < 0 || nextColumn >= heights[0].length) continue;
        if (heights[nextRow][nextColumn] > limit || seen.has(key(nextRow, nextColumn))) continue;
        seen.add(key(nextRow, nextColumn));
        waiting.push({ row: nextRow, column: nextColumn, steps: steps + 1 });
      }
    }
    return -1;
  };
  let tooLow = -401;
  let enough = 9000;
  while (enough - tooLow > 1) {
    const middle = Math.floor((tooLow + enough) / 2);
    if (walk(middle) === -1) tooLow = middle;
    else enough = middle;
  }
  return { highest: enough, steps: walk(enough) };
}

const travel = { linesToTake, lowestWay };
export default travel;
