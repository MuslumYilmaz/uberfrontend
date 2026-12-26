// Wrong: does not count a round with zero points.
// Fails: counts every round of a team
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    if (points) {
      total.sum += points;
      total.count += 1;
    }
    totals.set(team, total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = count ? sum / count : 0;
    if (best === null || average > best) best = average;
  }
  return best;
}
