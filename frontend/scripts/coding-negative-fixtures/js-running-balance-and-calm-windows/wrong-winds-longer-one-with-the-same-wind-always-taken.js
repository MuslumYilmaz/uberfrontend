// Wrong: fills the shorter lengths from the longer ones, and takes their start even when its own is earlier.
// Fails: takes the first one of several stretches that are equally calm
// Fails: works with hours without wind
// Fails: gives the right answers for 80 short lists
function fuelAtStart(trip, capacity, reserve) {
  // What the tank has to hold at this point, so that the rest of the trip works.
  let needed = reserve; // at the end of the trip, the reserve is enough
  for (let index = trip.length - 1; index >= 0; index -= 1) {
    needed = Math.max(reserve, needed - trip[index]);
    if (needed > capacity) return null; // here, not even a full tank is enough
  }
  return Math.ceil(needed);
}

function calmestStretches(winds) {
  const best = Array(winds.length).fill({ wind: Infinity, start: 0 });
  const open = [];
  for (let hour = 0; hour <= winds.length; hour += 1) {
    const wind = hour < winds.length ? winds[hour] : Infinity;
    let start = hour;
    while (open.length > 0 && open[open.length - 1].wind < wind) {
      const closed = open.pop();
      if (closed.wind < best[hour - closed.start - 1].wind) best[hour - closed.start - 1] = closed;
      start = closed.start;
    }
    if (open.length === 0 || open[open.length - 1].wind > wind) open.push({ wind, start });
  }
  for (let index = winds.length - 2; index >= 0; index -= 1) {
    if (best[index + 1].wind <= best[index].wind) best[index] = best[index + 1];
  }
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
