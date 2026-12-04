// Right: counting shots per plane, and a search on the meeting point.
const LIMIT = 100000;

function assertSameLength(first, second, name) {
  if (!Array.isArray(first) || !Array.isArray(second) || first.length !== second.length) {
    throw new TypeError(`${name} expects two arrays of the same length`);
  }
}

function assertIntegers(values, low, high, name) {
  for (const value of values) {
    if (!Number.isInteger(value) || value < low || value > high) {
      throw new TypeError(`${name} expects integers from ${low} to ${high}`);
    }
  }
}

function planesStopped(distances, speeds) {
  assertSameLength(distances, speeds, 'planesStopped');
  assertIntegers(distances, 1, LIMIT, 'planesStopped');
  assertIntegers(speeds, 1, LIMIT, 'planesStopped');
  const n = distances.length;
  // withShots[k] counts the planes that leave exactly k shots, at times 0 to k - 1, before they land.
  const withShots = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    withShots[Math.min(n, Math.ceil(distances[i] / speeds[i]))]++;
  }
  let atMost = 0;
  for (let shots = 1; shots <= n; shots++) {
    const before = atMost;
    atMost += withShots[shots];
    if (atMost > shots) {
      return Math.max(before, shots);
    }
  }
  return n;
}

function earliestMeetingTime(positions, maxSpeeds) {
  assertSameLength(positions, maxSpeeds, 'earliestMeetingTime');
  assertIntegers(positions, -LIMIT, LIMIT, 'earliestMeetingTime');
  assertIntegers(maxSpeeds, 1, LIMIT, 'earliestMeetingTime');
  if (positions.length === 0) {
    return 0;
  }
  // The longest time any object to the left of the point, and any object to its right, needs to reach it.
  const slowestArrivals = (point) => {
    let fromLeft = 0;
    let fromRight = 0;
    for (let i = 0; i < positions.length; i++) {
      const time = (point - positions[i]) / maxSpeeds[i];
      if (time > 0) {
        fromLeft = Math.max(fromLeft, time);
      } else {
        fromRight = Math.max(fromRight, -time);
      }
    }
    return [fromLeft, fromRight];
  };
  let low = Infinity;
  let high = -Infinity;
  for (const position of positions) {
    low = Math.min(low, position);
    high = Math.max(high, position);
  }
  for (let round = 0; round < 64; round++) {
    const middle = (low + high) / 2;
    const [fromLeft, fromRight] = slowestArrivals(middle);
    if (fromLeft < fromRight) {
      low = middle;
    } else {
      high = middle;
    }
  }
  const [fromLeft, fromRight] = slowestArrivals((low + high) / 2);
  return Math.max(fromLeft, fromRight);
}

const motion = { planesStopped, earliestMeetingTime };
export default motion;
