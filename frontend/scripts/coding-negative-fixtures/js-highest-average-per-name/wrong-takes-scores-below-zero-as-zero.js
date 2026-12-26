// Wrong: counts a round with fewer than zero points as a round with zero points.
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
// Fails: returns 0 when the best average is zero
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += Math.max(0, points);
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
