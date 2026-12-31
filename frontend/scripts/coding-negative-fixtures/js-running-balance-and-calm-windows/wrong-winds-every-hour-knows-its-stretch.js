// Wrong: right for short lists, but when two stretches meet, all hours of the right one have to move into the left one.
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
  const hours = winds.map((_, hour) => hour).sort((a, b) => winds[a] - winds[b]);
  const stretchOf = Array(winds.length).fill(null);
  const result = [];
  for (const hour of hours) {
    const left = stretchOf[hour - 1] ?? { start: hour, hours: [] };
    const right = stretchOf[hour + 1] ?? { start: hour, hours: [] };
    for (const other of [hour, ...right.hours]) {
      left.hours.push(other);
      stretchOf[other] = left;
    }
    while (result.length < left.hours.length) result.push({ wind: winds[hour], start: left.start });
  }
  return result;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
