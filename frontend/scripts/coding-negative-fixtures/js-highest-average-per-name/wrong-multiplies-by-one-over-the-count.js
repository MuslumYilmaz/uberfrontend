// Wrong: multiplies the sum by 1 / count, so 49 points in 49 rounds give a little less than 1.
// Fails: returns the average with its whole fraction
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum * (1 / count);
    if (best === null || average > best) best = average;
  }
  return best;
}
