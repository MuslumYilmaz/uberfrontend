// Wrong: compares with the best average after every round, although the average of a team can still fall.
// Fails: lets a weak last round lower the average of a team
// Fails: returns the average with its whole fraction
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const totals = new Map();
  let best = null;
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
    if (best === null || total.sum / total.count > best) best = total.sum / total.count;
  }
  return best;
}
