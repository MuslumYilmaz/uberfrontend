// Wrong: tests whether one endpoint lies strictly inside the other interval, which misses a candidate identical to a meeting.
// Fails: says whether a new meeting overlaps an existing one
// Fails: supports negative and decimal intervals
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
    if ((start > a && start < b) || (end > a && end < b) || (a > start && a < end) || (b > start && b < end)) {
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
    if (start >= lastEnd) {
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
    if (start >= ends[freed]) {
      freed++;
    } else {
      rooms++;
    }
  }
  return rooms;
}

const intervals = { overlapsAny, minRemovals, roomsNeeded };
export default intervals;
