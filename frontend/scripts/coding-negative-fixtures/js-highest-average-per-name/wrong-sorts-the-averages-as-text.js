// Wrong: sorts the averages without a comparing function, which sorts them as text.
// Fails: returns the highest average of any team
// Fails: finds the best average when every average is below zero
// Fails: keeps names apart that are not exactly equal
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  const groups = new Map();
  for (const [team, points] of rounds) {
    if (!groups.has(team)) groups.set(team, []);
    groups.get(team).push(points);
  }
  const averages = [...groups.values()].map((scores) => scores.reduce((a, b) => a + b, 0) / scores.length);
  averages.sort();
  return averages.at(-1) ?? null;
}
