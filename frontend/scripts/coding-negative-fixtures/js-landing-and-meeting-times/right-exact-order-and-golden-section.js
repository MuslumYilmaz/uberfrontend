// Right: landing times compared as exact fractions, and a golden-section search on the meeting point.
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
  const order = distances.map((_, i) => i).sort((a, b) => distances[a] * speeds[b] - distances[b] * speeds[a]);
  for (let shot = 0; shot < order.length; shot++) {
    const plane = order[shot];
    if (distances[plane] <= shot * speeds[plane]) {
      return shot;
    }
  }
  return order.length;
}

function earliestMeetingTime(positions, maxSpeeds) {
  assertSameLength(positions, maxSpeeds, 'earliestMeetingTime');
  assertIntegers(positions, -LIMIT, LIMIT, 'earliestMeetingTime');
  assertIntegers(maxSpeeds, 1, LIMIT, 'earliestMeetingTime');
  if (positions.length === 0) {
    return 0;
  }
  const timeToMeetAt = (point) => {
    let longest = 0;
    for (let i = 0; i < positions.length; i++) {
      longest = Math.max(longest, Math.abs(point - positions[i]) / maxSpeeds[i]);
    }
    return longest;
  };
  let low = positions[0];
  let high = positions[0];
  for (const position of positions) {
    low = Math.min(low, position);
    high = Math.max(high, position);
  }
  const ratio = (Math.sqrt(5) - 1) / 2;
  let a = high - ratio * (high - low);
  let b = low + ratio * (high - low);
  let costA = timeToMeetAt(a);
  let costB = timeToMeetAt(b);
  for (let round = 0; round < 90; round++) {
    if (costA <= costB) {
      high = b;
      b = a;
      costB = costA;
      a = high - ratio * (high - low);
      costA = timeToMeetAt(a);
    } else {
      low = a;
      a = b;
      costA = costB;
      b = low + ratio * (high - low);
      costB = timeToMeetAt(b);
    }
  }
  return Math.min(costA, costB, timeToMeetAt((low + high) / 2));
}

export default { planesStopped, earliestMeetingTime };
