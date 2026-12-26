// Wrong: takes the pairs out of the list with pop.
// Fails: leaves the list and the pairs in it as they are
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  const totals = new Map();
  while (rounds.length > 0) {
    const [team, points] = rounds.pop();
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    totals.set(team, { sum: total.sum + points, count: total.count + 1 });
  }
  return Math.max(...[...totals.values()].map(({ sum, count }) => sum / count));
}
