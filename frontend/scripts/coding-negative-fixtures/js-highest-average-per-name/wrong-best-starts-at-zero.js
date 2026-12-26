// Wrong: starts the best average at 0, so no average below zero can win.
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  let best = 0;
  for (const { sum, count } of totals.values()) {
    best = Math.max(best, sum / count);
  }
  return totals.size === 0 ? null : best;
}
