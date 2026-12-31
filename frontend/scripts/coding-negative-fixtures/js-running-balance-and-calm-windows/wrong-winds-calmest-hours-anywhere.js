// Wrong: sorts the hours by wind and takes the calmest ones, also when they are not next to each other.
// Fails: finds the right winds when strong hours stand between calm ones
// Fails: takes the first one of several stretches that are equally calm
// Fails: works when one hour is much stronger than all the others
// Fails: works with hours without wind
// Fails: works with small, large and decimal numbers in one list
// Fails: sees that two winds are different when they are almost the same
// Fails: gives the right answers for 80 short lists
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
  const hours = winds.map((_, hour) => hour).sort((a, b) => winds[a] - winds[b]);
  let start = Infinity;
  return hours.map((hour) => {
    start = Math.min(start, hour);
    return { wind: winds[hour], start };
  });
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
