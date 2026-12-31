// Wrong: keeps the winds in an Int32Array, which cuts off the decimals.
// Fails: works with small, large and decimal numbers in one list
// Fails: sees that two winds are different when they are almost the same
// Fails: gives the right answers in time when the wind gets weaker at first and then stronger again
// Fails: gives the right answers in time when calm hours stand between strong ones that get stronger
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
  const list = Int32Array.from(winds);
  const hours = winds.map((_, hour) => hour).sort((a, b) => list[a] - list[b]);
  const lengthAt = Array(winds.length).fill(0);
  const result = [];
  for (const hour of hours) {
    const before = lengthAt[hour - 1] ?? 0;
    const after = lengthAt[hour + 1] ?? 0;
    const length = before + 1 + after;
    lengthAt[hour - before] = length;
    lengthAt[hour + after] = length;
    while (result.length < length) result.push({ wind: list[hour], start: hour - before });
  }
  return result;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
