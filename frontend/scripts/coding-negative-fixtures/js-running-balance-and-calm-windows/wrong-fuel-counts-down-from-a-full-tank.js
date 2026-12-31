// Wrong: leaves with a full tank and takes away what was never used, but a pier fills up a tank with less fuel too.
// Fails: uses the fuel from a pier only after the ferry has been there
// Fails: has the reserve in the tank at the start too
// Fails: leaves the fuel at the pier that does not fit into the tank
// Fails: does not raise the start when the tank is then full at an earlier pier
// Fails: lets the tank hold parts of a litre during the trip
// Fails: gives the right start for 60 short trips
// Fails: works with a trip of 200 changes, in less than a second
function fuelAtStart(trip, capacity, reserve) {
  let tank = capacity;
  let lowest = capacity;
  for (const change of trip) {
    tank = Math.min(capacity, tank + change);
    lowest = Math.min(lowest, tank);
  }
  if (lowest < reserve) return null;
  return Math.ceil(capacity - (lowest - reserve));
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
