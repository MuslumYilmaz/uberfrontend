// Wrong: compares the averages with one decimal, so a team that is ahead by less than that can lose.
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
    if (best === null || Math.round(average * 10) > Math.round(best * 10)) {
      best = average;
    }
  }
  return best;
}
