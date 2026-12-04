// Wrong: adds an island only when the new cell touches no land and never lowers the count, so a cell that bridges two islands leaves both counted.
// Fails: merges every island that a new cell touches
// Fails: answers 100,000 additions on a 1,000-by-1,000 grid quickly
// Fails: answers 100,000 additions that keep growing one island quickly
// Fails: agrees with a cell-by-cell model on generated inputs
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
  const parent = new Int32Array(rows * cols).fill(-1);
  const size = new Int32Array(rows * cols);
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
  for (const [row, col] of positions) {
    const cell = row * cols + col;
    if (parent[cell] === -1) {
      parent[cell] = cell;
      size[cell] = 1;
      const neighbours = [];
      if (row > 0) neighbours.push(cell - cols);
      if (row < rows - 1) neighbours.push(cell + cols);
      if (col > 0) neighbours.push(cell - 1);
      if (col < cols - 1) neighbours.push(cell + 1);
      for (const next of neighbours) {
        if (parent[next] === -1) {
          continue;
        }
        let a = find(cell);
        let b = find(next);
        if (a === b) {
          continue;
        }
        if (size[a] < size[b]) {
          [a, b] = [b, a];
        }
        parent[b] = a;
        size[a] += size[b];
      }
      if (size[find(cell)] === 1) {
        islands++;
      }
    }
    counts.push(islands);
  }
  return counts;
}

export default islandCounts;
