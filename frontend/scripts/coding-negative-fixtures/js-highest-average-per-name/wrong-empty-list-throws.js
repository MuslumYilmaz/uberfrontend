// Wrong: calls reduce without a start value on no averages, which throws.
// Fails: returns null for an empty list
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }
  const averages = [...totals.values()].map(({ sum, count }) => sum / count);
  return averages.reduce((a, b) => Math.max(a, b));
}
