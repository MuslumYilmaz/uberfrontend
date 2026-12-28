// Wrong: removes spaces at the ends of a name.
// Fails: keeps names apart that are not exactly equal
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team.trim()) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team.trim(), total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best;
}
