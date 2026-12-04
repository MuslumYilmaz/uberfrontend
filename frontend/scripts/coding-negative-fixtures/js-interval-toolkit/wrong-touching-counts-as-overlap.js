// Wrong: uses <= in the overlap test and the greedy checks, so intervals that only touch are treated as overlapping.
// Fails: says whether a new meeting overlaps an existing one
// Fails: treats intervals that only touch as not overlapping
// Fails: removes the fewest intervals so that none overlap
// Fails: counts the rooms a set of meetings needs
// Fails: accepts intervals in any order
// Fails: supports negative and decimal intervals
// Fails: handles two hundred thousand intervals
// Fails: agrees with a brute-force model on generated sets
function assertInterval(interval, name) {
  if (!Array.isArray(interval) || interval.length !== 2 || !Number.isFinite(interval[0]) || !Number.isFinite(interval[1]) || interval[0] >= interval[1]) {
    throw new TypeError(`${name} expects intervals as [start, end] pairs of finite numbers with start < end`);
  }
}

function assertIntervals(intervals, name) {
  if (!Array.isArray(intervals)) {
    throw new TypeError(`${name} expects an array of intervals`);
  }
  for (const interval of intervals) {
    assertInterval(interval, name);
  }
}

function overlapsAny(meetings, candidate) {
  assertIntervals(meetings, 'overlapsAny');
  assertInterval(candidate, 'overlapsAny');
  const [start, end] = candidate;
  for (const [a, b] of meetings) {
    if (start <= b && a <= end) {
      return true;
    }
  }
  return false;
}

function minRemovals(intervals) {
  assertIntervals(intervals, 'minRemovals');
  const byEnd = [...intervals].sort((x, y) => x[1] - y[1]);
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of byEnd) {
    if (start > lastEnd) {
      kept++;
      lastEnd = end;
    }
  }
  return intervals.length - kept;
}

function roomsNeeded(meetings) {
  assertIntervals(meetings, 'roomsNeeded');
  const starts = meetings.map((meeting) => meeting[0]).sort((x, y) => x - y);
  const ends = meetings.map((meeting) => meeting[1]).sort((x, y) => x - y);
  let rooms = 0;
  let freed = 0;
  for (const start of starts) {
    if (start > ends[freed]) {
      freed++;
    } else {
      rooms++;
    }
  }
  return rooms;
}

const intervals = { overlapsAny, minRemovals, roomsNeeded };
export default intervals;
