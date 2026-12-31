// Wrong: begins at the calmest hour and always adds the calmer one of the two hours next to the stretch.
// Fails: finds the right winds when strong hours stand between calm ones
// Fails: takes the first one of several stretches that are equally calm
// Fails: works with hours without wind
// Fails: works with small, large and decimal numbers in one list
// Fails: sees that two winds are different when they are almost the same
// Fails: gives the right answers for 80 short lists
// Fails: gives the right answers in time when calm hours stand between strong ones that get weaker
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
  if (winds.length === 0) return [];
  let first = winds.indexOf(winds.reduce((calmest, wind) => Math.min(calmest, wind)));
  let last = first;
  let wind = winds[first];
  const result = [{ wind, start: first }];
  while (result.length < winds.length) {
    const before = first > 0 ? winds[first - 1] : Infinity;
    const after = last < winds.length - 1 ? winds[last + 1] : Infinity;
    if (before <= after) first -= 1;
    else last += 1;
    wind = Math.max(wind, Math.min(before, after));
    result.push({ wind, start: first });
  }
  return result;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
