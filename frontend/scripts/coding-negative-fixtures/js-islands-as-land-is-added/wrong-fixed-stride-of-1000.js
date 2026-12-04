// Wrong: numbers cells row * 1000 + col in a Map, which only works while a grid has at most 1,000 columns.
// Fails: works on single-row, single-column and non-square grids
function assertDimension(value, name) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new TypeError(`islandCounts expects ${name} to be a positive integer`);
  }
}

function assertPositions(positions, rows, cols) {
  if (!Array.isArray(positions)) {
    throw new TypeError('islandCounts expects positions to be an array of [row, col] pairs');
  }
  for (let i = 0; i < positions.length; i++) {
    const position = positions[i];
    if (!Array.isArray(position) || position.length !== 2) {
      throw new TypeError(`islandCounts expects position ${i} to be an array of two integers`);
    }
    const [row, col] = position;
    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      throw new TypeError(`islandCounts expects position ${i} to hold two integers`);
    }
    if (row < 0 || row >= rows || col < 0 || col >= cols) {
      throw new TypeError(`islandCounts expects position ${i} to lie inside the ${rows} x ${cols} grid`);
    }
  }
}

function islandCounts(rows, cols, positions) {
  assertDimension(rows, 'rows');
  assertDimension(cols, 'cols');
  assertPositions(positions, rows, cols);
  const islandOf = new Map();
  const members = new Map();
  let nextLabel = 0;
  const counts = [];
  for (const [row, col] of positions) {
    const cell = row * 1000 + col;
    if (!islandOf.has(cell)) {
      const touching = new Set();
      const look = (inside, next) => {
        if (inside && islandOf.has(next)) {
          touching.add(islandOf.get(next));
        }
      };
      look(row > 0, cell - 1000);
      look(row < rows - 1, cell + 1000);
      look(col > 0, cell - 1);
      look(col < cols - 1, cell + 1);
      let kept = -1;
      for (const label of touching) {
        if (kept === -1 || members.get(label).length > members.get(kept).length) {
          kept = label;
        }
      }
      if (kept === -1) {
        kept = nextLabel++;
        members.set(kept, []);
      }
      const keptCells = members.get(kept);
      for (const label of touching) {
        if (label === kept) {
          continue;
        }
        for (const moved of members.get(label)) {
          islandOf.set(moved, kept);
          keptCells.push(moved);
        }
        members.delete(label);
      }
      islandOf.set(cell, kept);
      keptCells.push(cell);
    }
    counts.push(members.size);
  }
  return counts;
}

export default islandCounts;
