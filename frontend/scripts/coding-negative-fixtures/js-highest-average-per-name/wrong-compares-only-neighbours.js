// Wrong: starts a new team whenever the name changes, as if the list were sorted by name.
// Fails: finds the rounds of a team anywhere in the list
// Fails: keeps names apart that are not exactly equal
export default function topAverage(rounds) {
  let best = null;
  let index = 0;
  while (index < rounds.length) {
    const team = rounds[index][0];
    let sum = 0;
    let count = 0;
    while (index < rounds.length && rounds[index][0] === team) {
      sum += rounds[index][1];
      count += 1;
      index += 1;
    }
    if (best === null || sum / count > best) best = sum / count;
  }
  return best;
}
