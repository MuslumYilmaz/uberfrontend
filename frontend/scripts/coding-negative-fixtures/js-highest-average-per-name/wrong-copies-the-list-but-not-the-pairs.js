// Wrong: copies the list and adds the points up in its pairs, which are still the pairs of the caller.
// Fails: leaves the list and the pairs in it as they are
export default function topAverage(rounds) {
  const first = new Map();
  const counts = new Map();
  for (const round of [...rounds]) {
    const [team, points] = round;
    if (first.has(team)) first.get(team)[1] += points;
    else first.set(team, round);
    counts.set(team, (counts.get(team) ?? 0) + 1);
  }
  const averages = [...first].map(([team, round]) => round[1] / counts.get(team));
  return averages.length ? Math.max(...averages) : null;
}
