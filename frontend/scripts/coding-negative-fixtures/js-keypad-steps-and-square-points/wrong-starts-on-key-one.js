// Wrong: starts the finger on key 1 instead of on the first digit of the code.
// Fails: counts the steps between keys that are not diagonal neighbours
// Fails: counts a diagonal move to a neighbouring key as one step
// Fails: counts nothing for pressing the same key again, a one-digit code or no code
// Fails: keypadSteps agrees with codes built from moves of known length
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
  for (let i = 0; i < code.length; i++) {
    const from = i === 0 ? 0 : Number(code[i - 1]) - 1;
    const to = Number(code[i]) - 1;
    const rows = Math.abs(Math.floor(from / 3) - Math.floor(to / 3));
    const columns = Math.abs((from % 3) - (to % 3));
    steps += Math.max(rows, columns);
  }
  return steps;
}

const WIDTH = 2 * LIMIT + 1;
const keyOf = (x, y) => (x + LIMIT) * WIDTH + (y + LIMIT);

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
  for (let a = 0; a < xs.length; a++) {
    for (let c = a + 1; c < xs.length; c++) {
      const sumX = xs[a] + xs[c];
      const sumY = ys[a] + ys[c];
      const dx = xs[c] - xs[a];
      const dy = ys[c] - ys[a];
      if ((sumX - dy) % 2 !== 0) {
        continue;
      }
      const bx = (sumX - dy) / 2;
      const by = (sumY + dx) / 2;
      const dX = (sumX + dy) / 2;
      const dY = (sumY - dx) / 2;
      if (!isCoordinate(bx) || !isCoordinate(by) || !isCoordinate(dX) || !isCoordinate(dY)) {
        continue;
      }
      if (present.has(keyOf(bx, by)) && present.has(keyOf(dX, dY))) {
        return true;
      }
    }
  }
  return false;
}

const keypadSquares = { keypadSteps, hasSquare };
export default keypadSquares;
