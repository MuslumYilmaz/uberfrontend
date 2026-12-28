// Wrong: returns the average of all rounds and does not look at the teams.
// Fails: returns the highest average of any team
// Fails: lets a weak last round lower the average of a team
// Fails: finds the rounds of a team anywhere in the list
// Fails: counts half points
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
// Fails: returns 0 when the best average is zero
// Fails: takes any text as the name of a team
// Fails: keeps names apart that are not exactly equal
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  if (rounds.length === 0) return null;
  const sum = rounds.reduce((total, [, points]) => total + points, 0);
  return sum / rounds.length;
}
