// Wrong: forgets the stretches that are still open at the end of the list.
// Fails: finds the calmest stretch for every length
// Fails: finds the right winds when strong hours stand between calm ones
// Fails: works when the wind gets stronger or weaker all the time
// Fails: takes the first one of several stretches that are equally calm
// Fails: works with equal values next to each other
// Fails: works when one hour is much stronger than all the others
// Fails: works with hours without wind
// Fails: works with small, large and decimal numbers in one list
// Fails: sees that two winds are different when they are almost the same
// Fails: works with a single hour and with an empty list
// Fails: gives the right answers for 80 short lists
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
  const keepCalmer = (index, { wind, start }) => {
    const known = best[index];
    if (wind < known.wind || (wind === known.wind && start < known.start)) best[index] = { wind, start };
  };
  const open = [];
  for (let hour = 0; hour < winds.length; hour += 1) {
    const wind = winds[hour];
    let start = hour;
    while (open.length > 0 && open[open.length - 1].wind < wind) {
      const closed = open.pop();
      keepCalmer(hour - closed.start - 1, closed);
      start = closed.start;
    }
    if (open.length === 0 || open[open.length - 1].wind > wind) open.push({ wind, start });
  }
  for (let index = winds.length - 2; index >= 0; index -= 1) {
    keepCalmer(index, best[index + 1]);
  }
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
