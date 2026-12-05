// Wrong: checks each position as the loop reaches it, but looks for a repeat with a 'row,col' string key first, so ['1', 1] after [1, 1] counts as a repeat instead of throwing a TypeError.
// Fails: throws a TypeError for a bad positions list or a bad position anywhere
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
  if (!Array.isArray(positions)) {
    throw new TypeError('islandCounts expects an array of positions');
  }
  const parent = new Int32Array(rows * cols).fill(-1);
  const seen = new Set();
  const find = (start) => {
    let cell = start;
    while (parent[cell] !== cell) {
      parent[cell] = parent[parent[cell]];
      cell = parent[cell];
    }
    return cell;
  };
  const counts = [];
  let islands = 0;
  for (let i = 0; i < positions.length; i++) {
    const position = positions[i];
    const key = String(position);
    if (seen.has(key)) {
      counts.push(islands);
      continue;
    }
    assertPositions([position], rows, cols);
    seen.add(key);
    const [row, col] = position;
    const cell = row * cols + col;
    parent[cell] = cell;
    islands++;
    const neighbours = [];
    if (row > 0) neighbours.push(cell - cols);
    if (row < rows - 1) neighbours.push(cell + cols);
    if (col > 0) neighbours.push(cell - 1);
    if (col < cols - 1) neighbours.push(cell + 1);
    for (const next of neighbours) {
      if (parent[next] === -1) {
        continue;
      }
      const a = find(cell);
      const b = find(next);
      if (a !== b) {
        parent[b] = a;
        islands--;
      }
    }
    counts.push(islands);
  }
  return counts;
}

export default islandCounts;
