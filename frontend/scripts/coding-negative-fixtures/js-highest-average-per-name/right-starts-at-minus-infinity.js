// Right: starts at -Infinity and answers the empty list at the end.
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
  return best === -Infinity ? null : best;
}
