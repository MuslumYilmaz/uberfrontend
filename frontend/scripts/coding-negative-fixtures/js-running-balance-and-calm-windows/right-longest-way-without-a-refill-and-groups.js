// Right: compares the largest loss after a full tank with the room in it, and joins calm hours in groups with a leader.
function fuelAtStart(trip, capacity, reserve) {
  const room = capacity - reserve;
  let sum = 0;
  let highest = 0;
  let start = reserve;
  for (const change of trip) {
    sum += change;
    highest = Math.max(highest, sum);
    if (highest - sum > room) return null;
    start = Math.max(start, reserve - sum);
  }
  return Math.ceil(start);
}

function calmestStretches(winds) {
  const leader = winds.map((_, hour) => hour);
  const first = winds.map((_, hour) => hour);
  const size = winds.map(() => 0);
  const find = (hour) => {
    while (leader[hour] !== hour) {
      leader[hour] = leader[leader[hour]];
      hour = leader[hour];
    }
    return hour;
  };
  const join = (a, b) => {
    let large = find(a);
    let small = find(b);
    if (size[large] < size[small]) [large, small] = [small, large];
    leader[small] = large;
    first[large] = Math.min(first[large], first[small]);
    size[large] += size[small];
  };

  const answers = [];
  const order = [...winds.keys()].sort((a, b) => winds[a] - winds[b] || a - b);
  let longest = 0;
  for (const hour of order) {
    size[hour] = 1;
    if (hour > 0 && size[find(hour - 1)] > 0) join(hour, hour - 1);
    if (hour + 1 < winds.length && size[find(hour + 1)] > 0) join(hour, hour + 1);
    const group = find(hour);
    for (; longest < size[group]; longest += 1) answers.push({ start: first[group], wind: winds[hour] });
  }
  return answers;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
