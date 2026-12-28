// Wrong: takes the mean of the old average and the new points in every step.
// Fails: counts every round of a team
// Fails: finds the rounds of a team anywhere in the list
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  const averages = new Map();
  for (const [team, points] of rounds) {
    averages.set(team, averages.has(team) ? (averages.get(team) + points) / 2 : points);
  }
  if (averages.size === 0) return null;
  return Math.max(...averages.values());
}
