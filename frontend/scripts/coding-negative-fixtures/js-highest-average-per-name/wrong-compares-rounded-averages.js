// Wrong: compares the averages without their fractions, so 7.5 does not win against 7.
// Fails: returns the average with its whole fraction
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
    const average = sum / count;
    if (best === null || Math.floor(average) > Math.floor(best)) best = average;
  }
  return best;
}
