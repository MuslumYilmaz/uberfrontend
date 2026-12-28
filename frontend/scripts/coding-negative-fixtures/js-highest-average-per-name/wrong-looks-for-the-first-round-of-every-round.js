// Wrong: finds the teams by looking for the first round with the same name, again for every round.
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  const totals = rounds
    .filter(([team], index) => rounds.findIndex(([other]) => other === team) === index)
    .map(([team]) => ({ team, sum: 0, count: 0 }));
  const byTeam = new Map(totals.map((total) => [total.team, total]));
  for (const [team, points] of rounds) {
    const total = byTeam.get(team);
    total.sum += points;
    total.count += 1;
  }
  return totals.length ? Math.max(...totals.map(({ sum, count }) => sum / count)) : null;
}
