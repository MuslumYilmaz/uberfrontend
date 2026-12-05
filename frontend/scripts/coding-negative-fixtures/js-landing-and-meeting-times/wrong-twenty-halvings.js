// Wrong: stops the search after 20 halvings, which leaves an error far above 0.000001 when the positions are spread out.
// Fails: finds the earliest time at which all objects can meet
// Fails: weighs each object by its own maximum speed, wherever it stands
// Fails: handles 100,000 objects
// Fails: earliestMeetingTime agrees with meeting times built by a generator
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
  const arrivals = distances.map((distance, i) => distance / speeds[i]).sort((a, b) => a - b);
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
  for (let round = 0; round < 20; round++) {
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
