// Wrong: reorders the caller's distances and speeds in place by landing time before counting.
// Fails: leaves the arrays unchanged, frozen arrays included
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
  const order = distances.map((_, i) => i).sort((a, b) => distances[a] / speeds[a] - distances[b] / speeds[b]);
  const sortedDistances = order.map((i) => distances[i]);
  const sortedSpeeds = order.map((i) => speeds[i]);
  for (let i = 0; i < order.length; i++) {
    distances[i] = sortedDistances[i];
    speeds[i] = sortedSpeeds[i];
  }
  const arrivals = distances.map((distance, i) => distance / speeds[i]);
  for (let shot = 0; shot < arrivals.length; shot++) {
    if (arrivals[shot] <= shot) {
      return shot;
    }
  }
  return arrivals.length;
}

function earliestMeetingTime(positions, maxSpeeds) {
  assertSameLength(positions, maxSpeeds, 'earliestMeetingTime');
  assertIntegers(positions, -LIMIT, LIMIT, 'earliestMeetingTime');
  assertIntegers(maxSpeeds, 1, LIMIT, 'earliestMeetingTime');
  let leftmost = Infinity;
  let rightmost = -Infinity;
  for (const position of positions) {
    leftmost = Math.min(leftmost, position);
    rightmost = Math.max(rightmost, position);
  }
  if (positions.length === 0) {
    return 0;
  }
  const allCanMeetBy = (time) => {
    let latestLeftEdge = -Infinity;
    let earliestRightEdge = Infinity;
    for (let i = 0; i < positions.length; i++) {
      latestLeftEdge = Math.max(latestLeftEdge, positions[i] - maxSpeeds[i] * time);
      earliestRightEdge = Math.min(earliestRightEdge, positions[i] + maxSpeeds[i] * time);
    }
    return latestLeftEdge <= earliestRightEdge;
  };
  let low = 0;
  let high = (rightmost - leftmost) / 2;
  for (let round = 0; round < 64; round++) {
    const middle = (low + high) / 2;
    if (allCanMeetBy(middle)) {
      high = middle;
    } else {
      low = middle;
    }
  }
  return high;
}

const motion = { planesStopped, earliestMeetingTime };
export default motion;
