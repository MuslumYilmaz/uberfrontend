// Wrong: splits the list at its strongest hour and calls itself for both sides, which goes too deep for a long list.
// Fails: gives the right answers in time when the wind gets weaker at first and then stronger again
// Fails: gives the right answers in time when the wind is the same in every hour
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
  const keepCalmer = (index, { wind, start }) => {
    const known = best[index];
    if (wind < known.wind || (wind === known.wind && start < known.start)) best[index] = { wind, start };
  };
  const split = (from, to) => {
    if (from > to) return;
    let strongest = from;
    for (let hour = from; hour <= to; hour += 1) {
      if (winds[hour] > winds[strongest]) strongest = hour;
    }
    keepCalmer(to - from, { wind: winds[strongest], start: from });
    split(from, strongest - 1);
    split(strongest + 1, to);
  };
  split(0, winds.length - 1);
  for (let index = winds.length - 2; index >= 0; index -= 1) keepCalmer(index, best[index + 1]);
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
