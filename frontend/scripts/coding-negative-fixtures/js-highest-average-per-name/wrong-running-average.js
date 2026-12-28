// Wrong: corrects the average after every round, and the small errors add up.
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const averages = new Map();
  for (const [team, points] of rounds) {
    const entry = averages.get(team) ?? { value: 0, count: 0 };
    entry.count += 1;
    entry.value += (points - entry.value) / entry.count;
    averages.set(team, entry);
  }
  let best = null;
  for (const { value } of averages.values()) {
    if (best === null || value > best) best = value;
  }
  return best;
}
