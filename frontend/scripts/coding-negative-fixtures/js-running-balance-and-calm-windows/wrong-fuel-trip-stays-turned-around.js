// Wrong: turns the trip around, and turns it back only when there is an answer
// Fails: does not change the trip
function fuelAtStart(trip, capacity, reserve) {
  trip.reverse();
  let needed = reserve;
  for (const change of trip) {
    needed = Math.max(reserve, needed - change);
    if (needed > capacity) return null;
  }
  trip.reverse();
  return Math.ceil(needed);
}

function calmestStretches(winds) {
  const best = Array(winds.length).fill({ wind: Infinity, start: 0 });
  const keep = (i, c) => {
    const k = best[i];
    if (c.wind < k.wind || (c.wind === k.wind && c.start < k.start)) best[i] = c;
  };
  const open = [];
  for (let hour = 0; hour <= winds.length; hour += 1) {
    const wind = hour < winds.length ? winds[hour] : Infinity;
    let start = hour;
    while (open.length && open[open.length - 1].wind < wind) {
      const closed = open.pop();
      keep(hour - closed.start - 1, closed);
      start = closed.start;
    }
    if (!open.length || open[open.length - 1].wind > wind) open.push({ wind, start });
  }
  for (let i = winds.length - 2; i >= 0; i -= 1) keep(i, best[i + 1]);
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
