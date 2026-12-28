// Wrong: ends with best || null, which turns a best average of 0 into null.
// Fails: returns 0 when the best average is zero
// Fails: is exact for a team with many rounds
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
  return totals.size === 0 ? null : best || null;
}
