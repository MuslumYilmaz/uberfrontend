// Right: a sorted array used as a min-heap of end times for the rooms question, and the sort-by-end greedy for removals.
function assertInterval(interval, name) {
  if (!Array.isArray(interval) || interval.length !== 2 || !Number.isFinite(interval[0]) || !Number.isFinite(interval[1]) || interval[0] >= interval[1]) {
    throw new TypeError(`${name} expects [start, end] pairs`);
  }
}

function assertIntervals(intervals, name) {
  if (!Array.isArray(intervals)) throw new TypeError(`${name} expects an array`);
  intervals.forEach((interval) => assertInterval(interval, name));
}

function overlapsAny(meetings, candidate) {
  assertIntervals(meetings, 'overlapsAny');
  assertInterval(candidate, 'overlapsAny');
  for (let i = 0; i < meetings.length; i++) {
    if (candidate[0] < meetings[i][1] && meetings[i][0] < candidate[1]) return true;
  }
  return false;
}

function minRemovals(intervals) {
  assertIntervals(intervals, 'minRemovals');
  const sorted = intervals.slice().sort((x, y) => x[1] - y[1] || x[0] - y[0]);
  let removed = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of sorted) {
    if (start < lastEnd) removed++;
    else lastEnd = end;
  }
  return removed;
}

function roomsNeeded(meetings) {
  assertIntervals(meetings, 'roomsNeeded');
  const sorted = meetings.slice().sort((x, y) => x[0] - y[0]);
  const ends = [];
  let rooms = 0;
  for (const [start, end] of sorted) {
    while (ends.length > 0 && ends[0] <= start) ends.shift();
    let i = 0;
    while (i < ends.length && ends[i] < end) i++;
    ends.splice(i, 0, end);
    if (ends.length > rooms) rooms = ends.length;
  }
  return rooms;
}

export default { overlapsAny, minRemovals, roomsNeeded };
