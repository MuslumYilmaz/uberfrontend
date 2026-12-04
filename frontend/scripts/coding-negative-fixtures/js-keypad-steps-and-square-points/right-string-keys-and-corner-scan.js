// Right: the larger difference through a lookup string, and opposite corners with string keys.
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
  const layout = '123456789';
  let steps = 0;
  for (let i = 1; i < code.length; i++) {
    const from = layout.indexOf(code[i - 1]);
    const to = layout.indexOf(code[i]);
    steps += Math.max(Math.abs(Math.floor(from / 3) - Math.floor(to / 3)), Math.abs((from % 3) - (to % 3)));
  }
  return steps;
}

function hasSquare(points) {
  assertPoints(points);
  const keys = new Set(points.map(([x, y]) => `${x},${y}`));
  const distinct = [...keys].map((key) => key.split(',').map(Number));
  for (let a = 0; a < distinct.length; a++) {
    for (let c = a + 1; c < distinct.length; c++) {
      const [ax, ay] = distinct[a];
      const [cx, cy] = distinct[c];
      const doubledX = ax + cx - (cy - ay);
      const doubledY = ay + cy + (cx - ax);
      if (doubledX % 2 !== 0 || doubledY % 2 !== 0) {
        continue;
      }
      const b = `${doubledX / 2},${doubledY / 2}`;
      const d = `${(ax + cx + (cy - ay)) / 2},${(ay + cy - (cx - ax)) / 2}`;
      if (keys.has(b) && keys.has(d)) {
        return true;
      }
    }
  }
  return false;
}

export default { keypadSteps, hasSquare };
