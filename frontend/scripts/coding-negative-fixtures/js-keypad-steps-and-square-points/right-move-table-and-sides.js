// Right: a table of moves walked out once, and sides turned a quarter turn with a Map of columns.
const LIMIT = 1000000;

function assertCode(code) {
  if (typeof code !== 'string' || !/^[1-9]*$/.test(code)) {
    throw new TypeError('keypadSteps expects a string of the digits 1 to 9');
  }
}

function isCoordinate(value) {
  return Number.isInteger(value) && value >= -LIMIT && value <= LIMIT;
}

function assertPoints(points) {
  if (!Array.isArray(points)) {
    throw new TypeError('hasSquare expects an array of [x, y] points');
  }
  for (const point of points) {
    if (!Array.isArray(point) || point.length !== 2 || !isCoordinate(point[0]) || !isCoordinate(point[1])) {
      throw new TypeError('hasSquare expects every point to be [x, y] with integers from -1,000,000 to 1,000,000');
    }
  }
}

// Fewest moves between every two keys, found once by walking the keypad one neighbouring key at a time.
const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const areNeighbours = (a, b) =>
  a !== b && Math.abs(Math.floor((a - 1) / 3) - Math.floor((b - 1) / 3)) <= 1 && Math.abs(((a - 1) % 3) - ((b - 1) % 3)) <= 1;
const MOVES = KEYS.map((start) => {
  const moves = new Array(10).fill(-1);
  moves[start] = 0;
  let frontier = [start];
  while (frontier.length > 0) {
    const next = [];
    for (const key of frontier) {
      for (const other of KEYS) {
        if (moves[other] === -1 && areNeighbours(key, other)) {
          moves[other] = moves[key] + 1;
          next.push(other);
        }
      }
    }
    frontier = next;
  }
  return moves;
});

function keypadSteps(code) {
  assertCode(code);
  let steps = 0;
  for (let i = 1; i < code.length; i++) {
    steps += MOVES[Number(code[i - 1]) - 1][Number(code[i])];
  }
  return steps;
}

function hasSquare(points) {
  assertPoints(points);
  // The distinct points, grouped by x into sets of y.
  const columns = new Map();
  const xs = [];
  const ys = [];
  for (const [x, y] of points) {
    let column = columns.get(x);
    if (column === undefined) {
      column = new Set();
      columns.set(x, column);
    }
    if (!column.has(y)) {
      column.add(y);
      xs.push(x);
      ys.push(y);
    }
  }
  const isPoint = (x, y) => {
    const column = columns.get(x);
    return column !== undefined && column.has(y);
  };
  for (let p = 0; p < xs.length; p++) {
    for (let q = p + 1; q < xs.length; q++) {
      const dx = xs[q] - xs[p];
      const dy = ys[q] - ys[p];
      // The side from p to q, turned a quarter turn either way, gives the other two corners.
      if (isPoint(xs[p] - dy, ys[p] + dx) && isPoint(xs[q] - dy, ys[q] + dx)) {
        return true;
      }
      if (isPoint(xs[p] + dy, ys[p] - dx) && isPoint(xs[q] + dy, ys[q] - dx)) {
        return true;
      }
    }
  }
  return false;
}

const keypadSquares = { keypadSteps, hasSquare };
export default keypadSquares;
