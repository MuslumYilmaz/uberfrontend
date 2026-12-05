// Right: a Map keyed by 'row,col' strings, a recursive find with full path compression, union by rank, and each position checked as the loop reaches it.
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
  const parent = new Map();
  const rank = new Map();
  const find = (key) => {
    const up = parent.get(key);
    if (up === key) {
      return key;
    }
    const root = find(up);
    parent.set(key, root);
    return root;
  };
  const counts = [];
  let islands = 0;
  for (let i = 0; i < positions.length; i++) {
    const position = positions[i];
    if (!Array.isArray(position) || position.length !== 2) {
      throw new TypeError('islandCounts expects every position to be a pair');
    }
    const [row, col] = position;
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || row >= rows || col < 0 || col >= cols) {
      throw new TypeError('islandCounts expects every position to be two integers inside the grid');
    }
    const key = `${row},${col}`;
    if (!parent.has(key)) {
      parent.set(key, key);
      rank.set(key, 0);
      islands++;
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const r = row + dr;
        const c = col + dc;
        const other = `${r},${c}`;
        if (r < 0 || r >= rows || c < 0 || c >= cols || !parent.has(other)) {
          continue;
        }
        const a = find(key);
        const b = find(other);
        if (a !== b) {
          if (rank.get(a) < rank.get(b)) {
            parent.set(a, b);
          } else if (rank.get(a) > rank.get(b)) {
            parent.set(b, a);
          } else {
            parent.set(b, a);
            rank.set(a, rank.get(a) + 1);
          }
          islands--;
        }
      }
    }
    counts.push(islands);
  }
  return counts;
}

export default islandCounts;
