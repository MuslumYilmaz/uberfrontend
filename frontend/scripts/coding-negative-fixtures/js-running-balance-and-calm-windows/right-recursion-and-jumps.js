// Right: asks each change what it needs in front of it, and jumps over whole stretches to find the borders.
function fuelAtStart(trip, capacity, reserve) {
  const neededBefore = (index) => {
    if (index === trip.length) return reserve;
    const later = neededBefore(index + 1);
    return later > capacity ? later : Math.max(reserve, later - trip[index]);
  };
  const needed = Math.ceil(neededBefore(0));
  return needed <= capacity ? needed : null;
}

function calmestStretches(winds) {
  const from = [];
  for (let hour = 0; hour < winds.length; hour += 1) {
    let start = hour;
    while (start > 0 && winds[start - 1] <= winds[hour]) start = from[start - 1];
    from[hour] = start;
  }
  const to = [];
  for (let hour = winds.length - 1; hour >= 0; hour -= 1) {
    let end = hour;
    while (end < winds.length - 1 && winds[end + 1] <= winds[hour]) end = to[end + 1];
    to[hour] = end;
  }
  const byLength = new Map();
  for (const [hour, wind] of winds.entries()) {
    const length = to[hour] - from[hour] + 1;
    const known = byLength.get(length);
    if (!known || wind < known.wind) byLength.set(length, { wind, start: from[hour] });
  }
  const answers = [];
  let calmest;
  for (let length = winds.length; length > 0; length -= 1) {
    const own = byLength.get(length);
    if (!calmest || (own && (own.wind < calmest.wind || (own.wind === calmest.wind && own.start < calmest.start)))) calmest = own;
    answers.push({ ...calmest });
  }
  return answers.reverse();
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
