// Right: the event sweep for rooms and the sort-by-start greedy with a shrinking kept end for removals.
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
  return meetings.some(([a, b]) => candidate[0] < b && a < candidate[1]);
}

function minRemovals(intervals) {
  assertIntervals(intervals, 'minRemovals');
  const byStart = [...intervals].sort((x, y) => x[0] - y[0]);
  let removed = 0;
  let currentEnd = -Infinity;
  for (const [start, end] of byStart) {
    if (start < currentEnd) {
      removed++;
      currentEnd = Math.min(currentEnd, end);
    } else {
      currentEnd = end;
    }
  }
  return removed;
}

function roomsNeeded(meetings) {
  assertIntervals(meetings, 'roomsNeeded');
  const events = [];
  for (const [start, end] of meetings) {
    events.push([start, 1], [end, -1]);
  }
  events.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  let open = 0;
  let rooms = 0;
  for (const [, delta] of events) {
    open += delta;
    if (open > rooms) {
      rooms = open;
    }
  }
  return rooms;
}

const intervals = { overlapsAny, minRemovals, roomsNeeded };
export default intervals;
