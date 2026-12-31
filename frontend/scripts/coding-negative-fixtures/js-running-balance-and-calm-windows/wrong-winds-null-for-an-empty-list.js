// Wrong: returns null for an empty list.
// Fails: works with a single hour and with an empty list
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
  if (winds.length === 0) return null;
  const hours = winds.map((_, hour) => hour).sort((a, b) => winds[a] - winds[b]);
  const lengthAt = Array(winds.length).fill(0);
  const result = [];
  for (const hour of hours) {
    const before = lengthAt[hour - 1] ?? 0;
    const after = lengthAt[hour + 1] ?? 0;
    const length = before + 1 + after;
    lengthAt[hour - before] = length;
    lengthAt[hour + after] = length;
    while (result.length < length) result.push({ wind: winds[hour], start: hour - before });
  }
  return result;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
