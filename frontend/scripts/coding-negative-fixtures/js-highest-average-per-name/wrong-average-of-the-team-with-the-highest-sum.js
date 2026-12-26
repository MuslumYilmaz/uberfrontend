// Wrong: looks for the team with the highest sum and returns its average.
// Fails: returns the highest average of any team
// Fails: lets a weak last round lower the average of a team
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }
  const [best] = [...totals.values()].sort((a, b) => b.sum - a.sum);
  return best ? best.sum / best.count : null;
}
