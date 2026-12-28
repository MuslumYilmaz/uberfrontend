// Wrong: returns undefined for an empty list, because it takes the first of no averages.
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
  averages.sort((a, b) => b - a);
  return averages[0];
}
