// Right: never changes an array: every round makes a new list of scores for its team.
export default function topAverage(rounds) {
  const scoresOf = new Map();
  for (const [team, points] of rounds) {
    scoresOf.set(team, [...(scoresOf.get(team) ?? []), points]);
  }
  const averages = [...scoresOf.values()].map((scores) => scores.reduce((a, b) => a + b, 0) / scores.length);
  const [best = null] = averages.sort((a, b) => b - a);
  return best;
}
