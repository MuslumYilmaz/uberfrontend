// Wrong: puts a very strong hour at the end of the list of the caller and leaves it there.
// Fails: does not change the list of winds
// Fails: gives the right answers in time when the wind gets weaker at first and then stronger again
// Fails: gives the right answers in time when the wind is the same in every hour
// Fails: gives the right answers in time when calm hours stand between strong ones that get stronger
// Fails: gives the right answers in time when calm hours stand between strong ones that get weaker
// Fails: gives the right answers in time when two winds take turns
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
  const keepCalmer = (index, stretch) => {
    const known = best[index];
    if (stretch.wind < known.wind || (stretch.wind === known.wind && stretch.start < known.start)) best[index] = stretch;
  };
  const open = [];
  winds.push(Infinity);
  winds.forEach((wind, hour) => {
    let start = hour;
    while (open.length > 0 && open[open.length - 1].wind < wind) {
      const closed = open.pop();
      keepCalmer(hour - closed.start - 1, closed);
      start = closed.start;
    }
    if (open.length === 0 || open[open.length - 1].wind > wind) open.push({ wind, start });
  });
  for (let index = best.length - 2; index >= 0; index -= 1) keepCalmer(index, best[index + 1]);
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
