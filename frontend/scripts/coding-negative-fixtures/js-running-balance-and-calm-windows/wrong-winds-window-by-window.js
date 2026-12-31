// Wrong: right for short lists, but it goes over the whole list again for every length.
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
  let strongest = winds;
  return winds.map((_, index) => {
    if (index > 0) strongest = strongest.slice(0, -1).map((wind, start) => Math.max(wind, winds[start + index]));
    let best = { wind: Infinity, start: 0 };
    strongest.forEach((wind, start) => {
      if (wind < best.wind) best = { wind, start };
    });
    return best;
  });
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
