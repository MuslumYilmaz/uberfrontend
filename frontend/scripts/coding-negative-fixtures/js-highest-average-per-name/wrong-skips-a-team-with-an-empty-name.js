// Wrong: takes an empty name for a missing one and leaves its rounds out.
// Fails: takes any text as the name of a team
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    if (!team) continue;
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }
  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best;
}
