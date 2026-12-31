// Wrong: compares the winds with fewer digits than they have
// Fails: sees that two winds are different when they are almost the same
function fuelAtStart(trip, capacity, reserve) {
  let needed = reserve;
  for (let i = trip.length - 1; i >= 0; i--) {
    needed = Math.max(reserve, needed - trip[i]);
    if (needed > capacity) return null;
  }
  return Math.ceil(needed);
}

function calmestStretches(winds) {
  const keys = Float32Array.from(winds);
  const best = Array.from({ length: winds.length }, () => ({ key: Infinity, wind: Infinity, start: 0 }));
  const offer = (k, key, wind, start) => {
    const b = best[k];
    if (key < b.key || (key === b.key && start < b.start)) best[k] = { key, wind, start };
  };
  const open = [];
  for (let hour = 0; hour <= winds.length; hour++) {
    const key = hour < winds.length ? keys[hour] : Infinity;
    let start = hour;
    while (open.length && open[open.length - 1].key < key) {
      const closed = open.pop();
      offer(hour - closed.start - 1, closed.key, closed.wind, closed.start);
      start = closed.start;
    }
    if (!open.length || open[open.length - 1].key > key) open.push({ key, wind: winds[hour], start });
  }
  for (let k = winds.length - 2; k >= 0; k--) offer(k, best[k + 1].key, best[k + 1].wind, best[k + 1].start);
  return best.map(({ wind, start }) => ({ wind, start }));
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
