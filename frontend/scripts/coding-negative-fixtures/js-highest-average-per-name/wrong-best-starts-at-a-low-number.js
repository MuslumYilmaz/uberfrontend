// Wrong: starts the best average at -9999, although points can be lower.
// Fails: finds the best average when every average is below zero
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  let best = -9999;
  for (const { sum, count } of totals.values()) {
    best = Math.max(best, sum / count);
  }
  return totals.size === 0 ? null : best;
}
