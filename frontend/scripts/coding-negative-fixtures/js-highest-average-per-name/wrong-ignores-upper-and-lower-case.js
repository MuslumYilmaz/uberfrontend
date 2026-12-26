// Wrong: treats two names as one team when they differ only in upper and lower case.
// Fails: keeps names apart that are not exactly equal
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team.toLowerCase()) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team.toLowerCase(), total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best;
}
