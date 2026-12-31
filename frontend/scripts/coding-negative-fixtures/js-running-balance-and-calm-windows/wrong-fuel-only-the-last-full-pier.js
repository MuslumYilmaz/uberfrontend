// Wrong: checks the way behind the last pier that fills the tank, but not the way behind the piers before it.
// Fails: leaves the fuel at the pier that does not fit into the tank
function fuelAtStart(trip, capacity, reserve) {
  let sum = 0;
  let lowest = 0;
  for (const change of trip) {
    sum += change;
    lowest = Math.min(lowest, sum);
  }
  const start = Math.ceil(reserve - lowest);
  if (start > capacity) return null;
  let tank = start;
  let lastFullPier = trip.length;
  trip.forEach((change, index) => {
    tank = Math.min(capacity, tank + change);
    if (change > 0 && tank === capacity) lastFullPier = index;
  });
  tank = capacity;
  for (const change of trip.slice(lastFullPier + 1)) {
    tank = Math.min(capacity, tank + change);
    if (tank < reserve) return null;
  }
  return start;
}

function calmestStretches(winds) {
  // best[0] is for the stretches with 1 hour, best[1] for those with 2 hours, and so on.
  const best = Array(winds.length).fill({ wind: Infinity, start: 0 });
  const keepCalmer = (index, { wind, start }) => {
    const known = best[index];
    if (wind < known.wind || (wind === known.wind && start < known.start)) best[index] = { wind, start };
  };

  // Stretches that can still get longer. The strongest one comes first, the calmest one last.
  const open = [];
  for (let hour = 0; hour <= winds.length; hour += 1) {
    const wind = hour < winds.length ? winds[hour] : Infinity; // the end of the list closes every stretch
    let start = hour;
    while (open.length > 0 && open[open.length - 1].wind < wind) {
      const closed = open.pop();
      keepCalmer(hour - closed.start - 1, closed);
      start = closed.start; // no hour of the closed stretch is as strong as this one
    }
    if (open.length === 0 || open[open.length - 1].wind > wind) open.push({ wind, start });
  }

  // The first hours of a long stretch are a shorter stretch, and it is not stronger than the long one.
  for (let index = winds.length - 2; index >= 0; index -= 1) {
    keepCalmer(index, best[index + 1]);
  }
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
