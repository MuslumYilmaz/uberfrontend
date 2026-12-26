// Wrong: asks with !best whether there is a best average yet, so any average replaces a best one of 0.
// Fails: returns 0 when the best average is zero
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
    if (!best || average > best) best = average;
  }
  return best;
}
