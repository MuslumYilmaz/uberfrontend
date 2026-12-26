// Wrong: rounds every score to a whole number before it adds.
// Fails: counts half points
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += Math.round(points);
    total.count += 1;
    totals.set(team, total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best;
}
