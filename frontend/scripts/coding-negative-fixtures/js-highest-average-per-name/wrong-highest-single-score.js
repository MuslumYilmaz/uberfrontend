// Wrong: returns the highest single score.
// Fails: returns the highest average of any team
// Fails: counts every round of a team
// Fails: lets a weak last round lower the average of a team
// Fails: finds the rounds of a team anywhere in the list
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
// Fails: returns 0 when the best average is zero
// Fails: takes any text as the name of a team
// Fails: keeps names apart that are not exactly equal
// Fails: is exact for a team with many rounds
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  return Math.max(...rounds.map(([, points]) => points).slice(0, 50_000));
}
