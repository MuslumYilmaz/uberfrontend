// Wrong: returns the text that toFixed makes, with two decimals.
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
// Fails: does not go through a long list again for every team
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  let best = null;
  for (const { sum, count } of totals.values()) {
    const average = sum / count;
    if (best === null || average > best) best = average;
  }
  return best === null ? null : best.toFixed(2);
}
