// Wrong: uses brackets on a Map, so the names clash with what a Map inherits.
// Fails: takes any text as the name of a team
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    if (!totals[team]) totals[team] = { sum: 0, count: 0 };
    totals[team].sum += points;
    totals[team].count += 1;
  }
  const averages = Object.values(totals).map(({ sum, count }) => sum / count);
  return averages.length === 0 ? null : Math.max(...averages);
}
