// Wrong: keys points as x times 3,000,001 plus y and looks up the corners beside each side without checking their range, so a corner far outside the range can share a key with a real point.
// Fails: returns false when no four points form a square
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

function keypadSteps(code) {
  assertCode(code);
  let steps = 0;
  for (let i = 1; i < code.length; i++) {
    const from = Number(code[i - 1]) - 1;
    const to = Number(code[i]) - 1;
    const rows = Math.abs(Math.floor(from / 3) - Math.floor(to / 3));
    const columns = Math.abs((from % 3) - (to % 3));
    steps += Math.max(rows, columns);
  }
  return steps;
}

const WIDTH = 3000001;
const keyOf = (x, y) => x * WIDTH + y;

function hasSquare(points) {
  assertPoints(points);
  const present = new Set();
  const xs = [];
  const ys = [];
  for (const [x, y] of points) {
    if (!present.has(keyOf(x, y))) {
      present.add(keyOf(x, y));
      xs.push(x);
      ys.push(y);
    }
  }
  for (let p = 0; p < xs.length; p++) {
    for (let q = p + 1; q < xs.length; q++) {
      const dx = xs[q] - xs[p];
      const dy = ys[q] - ys[p];
      if (present.has(keyOf(xs[p] - dy, ys[p] + dx)) && present.has(keyOf(xs[q] - dy, ys[q] + dx))) {
        return true;
      }
      if (present.has(keyOf(xs[p] + dy, ys[p] - dx)) && present.has(keyOf(xs[q] + dy, ys[q] - dx))) {
        return true;
      }
    }
  }
  return false;
}

const keypadSquares = { keypadSteps, hasSquare };
export default keypadSquares;
