// Right: keeps sum and count in an object that has no prototype.
export default function topAverage(rounds) {
  const totals = Object.create(null);
  for (const [team, points] of rounds) {
    totals[team] ??= { sum: 0, count: 0 };
    totals[team].sum += points;
    totals[team].count++;
  }
  const averages = Object.values(totals).map(({ sum, count }) => sum / count);
  if (!averages.length) return null;
  averages.sort((a, b) => b - a);
  return averages[0];
}
