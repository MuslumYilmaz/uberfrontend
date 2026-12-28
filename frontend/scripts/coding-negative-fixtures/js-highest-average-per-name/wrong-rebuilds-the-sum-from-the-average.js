// Wrong: keeps only the average and rebuilds the sum from it, so the error of every division stays in the result.
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  const teams = new Map();
  for (const [team, points] of rounds) {
    const { average, count } = teams.get(team) ?? { average: 0, count: 0 };
    teams.set(team, { average: (average * count + points) / (count + 1), count: count + 1 });
  }
  return Math.max(...[...teams.values()].map(({ average }) => average));
}
