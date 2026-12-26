// Wrong: takes the space in front of a name away, so " Herons" and "Herons" become one team.
// Fails: keeps names apart that are not exactly equal
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team.trimStart()) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team.trimStart(), total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best;
}
