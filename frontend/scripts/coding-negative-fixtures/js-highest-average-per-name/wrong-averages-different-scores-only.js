// Wrong: keeps the points of a team in a Set, so equal points count once.
// Fails: counts every round of a team
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  const groups = new Map();
  for (const [team, points] of rounds) {
    if (!groups.has(team)) groups.set(team, new Set());
    groups.get(team).add(points);
  }
  const averages = [...groups.values()].map((scores) => [...scores].reduce((a, b) => a + b, 0) / scores.size);
  return Math.max(...averages);
}
