// Wrong: goes through the whole list again for every team.
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  const teams = [...new Set(rounds.map(([team]) => team))];
  let best = null;
  for (const team of teams) {
    const scores = rounds.filter((round) => round[0] === team).map((round) => round[1]);
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    if (best === null || average > best) best = average;
  }
  return best;
}
