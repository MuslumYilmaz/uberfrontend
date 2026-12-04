// Wrong: overlapsAny validates each meeting only when it reaches it and returns true early, so a bad meeting after an overlapping one is never checked.
// Fails: throws a TypeError for bad input, in every function and at any position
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
  assertInterval(candidate, 'overlapsAny');
  if (!Array.isArray(meetings)) {
    throw new TypeError('overlapsAny expects an array of intervals');
  }
  const [start, end] = candidate;
  for (const meeting of meetings) {
    assertInterval(meeting, 'overlapsAny');
    if (start < meeting[1] && meeting[0] < end) {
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
