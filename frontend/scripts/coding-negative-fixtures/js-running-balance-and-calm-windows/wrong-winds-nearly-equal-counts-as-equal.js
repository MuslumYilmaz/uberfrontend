// Wrong: two winds with a tiny difference count as equal
// Fails: sees that two winds are different when they are almost the same
const EPS = 1e-9;

function fuelAtStart(trip, capacity, reserve) {
  let needed = reserve;
  for (let i = trip.length - 1; i >= 0; i -= 1) {
    needed = Math.max(reserve, needed - trip[i]);
    if (needed > capacity) return null;
  }
  return Math.ceil(needed);
}

function calmestStretches(winds) {
  const best = Array(winds.length).fill({ wind: Infinity, start: 0 });
  const keep = (i, c) => {
    const k = best[i];
    if (c.wind < k.wind - EPS || (Math.abs(c.wind - k.wind) <= EPS && c.start < k.start)) best[i] = c;
  };
  const open = [];
  for (let hour = 0; hour <= winds.length; hour += 1) {
    const wind = hour < winds.length ? winds[hour] : Infinity;
    let start = hour;
    while (open.length && wind - open[open.length - 1].wind > EPS) {
      const closed = open.pop();
      keep(hour - closed.start - 1, closed);
      start = closed.start;
    }
    if (!open.length || open[open.length - 1].wind - wind > EPS) open.push({ wind, start });
  }
  for (let i = winds.length - 2; i >= 0; i -= 1) keep(i, best[i + 1]);
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
