// Wrong: sorts the averages with a function that returns true or false.
// Fails: returns the highest average of any team
// Fails: lets a weak last round lower the average of a team
// Fails: finds the rounds of a team anywhere in the list
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
// Fails: takes any text as the name of a team
// Fails: keeps names apart that are not exactly equal
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  const groups = new Map();
  for (const [team, points] of rounds) {
    if (!groups.has(team)) groups.set(team, []);
    groups.get(team).push(points);
  }
  const averages = [...groups.values()].map((scores) => scores.reduce((a, b) => a + b, 0) / scores.length);
  averages.sort((a, b) => b > a);
  return averages[0] ?? null;
}
