// Wrong: divides every score by the number of rounds and adds the parts, so small errors add up.
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  const groups = new Map();
  for (const [team, points] of rounds) {
    if (!groups.has(team)) groups.set(team, []);
    groups.get(team).push(points);
  }
  const averages = [...groups.values()].map((scores) => scores.reduce((sum, score) => sum + score / scores.length, 0));
  return Math.max(...averages);
}
