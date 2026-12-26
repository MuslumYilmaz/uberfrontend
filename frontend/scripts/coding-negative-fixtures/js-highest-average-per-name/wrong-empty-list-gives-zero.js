// Wrong: returns 0 for an empty list.
// Fails: returns null for an empty list
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  let best = -Infinity;
  for (const { sum, count } of totals.values()) {
    best = Math.max(best, sum / count);
  }
  return totals.size === 0 ? 0 : best;
}
