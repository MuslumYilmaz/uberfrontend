// Wrong: makes one crossing out of neighbouring ones, in the list of the caller
// Fails: does not change the trip
function fuelAtStart(trip, capacity, reserve) {
  // Two crossings in a row count as one long crossing.
  for (let i = trip.length - 1; i > 0; i--) {
    if (trip[i] < 0 && trip[i - 1] < 0) {
      trip[i - 1] += trip[i];
      trip.splice(i, 1);
    }
  }
  let needed = reserve;
  for (let i = trip.length - 1; i >= 0; i--) {
    needed = Math.max(reserve, needed - trip[i]);
    if (needed > capacity) return null;
  }
  return Math.ceil(needed);
}

function calmestStretches(winds) {
  const order = Array.from(winds.keys()).sort((a, b) => winds[a] - winds[b] || a - b);
  const lengthAt = Array(winds.length).fill(0);
  const result = [];
  for (const hour of order) {
    const before = lengthAt[hour - 1] ?? 0;
    const after = lengthAt[hour + 1] ?? 0;
    const start = hour - before;
    const length = before + 1 + after;
    lengthAt[start] = length;
    lengthAt[hour + after] = length;
    while (result.length < length) result.push({ wind: winds[hour], start });
  }
  return result;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
