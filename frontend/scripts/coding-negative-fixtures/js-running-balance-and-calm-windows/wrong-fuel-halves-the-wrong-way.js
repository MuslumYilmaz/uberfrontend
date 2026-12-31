// Wrong: searches by halving, but leaves out the middle when it is enough.
// Fails: returns the smallest start for a trip without a pier
// Fails: uses the fuel from a pier only after the ferry has been there
// Fails: keeps the reserve after every change, and not only at the end
// Fails: does not raise the start when the tank is then full at an earlier pier
// Fails: returns whole litres when the trip has parts of a litre
// Fails: gives the right start for 60 short trips
function fuelAtStart(trip, capacity, reserve) {
  const isEnough = (start) => {
    let tank = start;
    return trip.every((change) => {
      tank = Math.min(capacity, tank + change);
      return tank >= reserve;
    });
  };
  if (!isEnough(capacity)) return null;
  let low = reserve;
  let high = capacity;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (isEnough(middle)) high = middle - 1;
    else low = middle + 1;
  }
  return low;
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
