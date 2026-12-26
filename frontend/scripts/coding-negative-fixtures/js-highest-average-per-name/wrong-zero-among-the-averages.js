// Wrong: adds a 0 to the averages, so that the empty list works.
// Fails: returns the average with its whole fraction
// Fails: finds the best average when every average is below zero
// Fails: returns null for an empty list
export default function topAverage(rounds) {
  const groups = Map.groupBy(rounds, ([team]) => team);
  const averages = [...groups.values()].map(
    (group) => group.reduce((sum, [, points]) => sum + points, 0) / group.length,
  );
  return Math.max(0, ...averages);
}
