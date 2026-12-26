// Wrong: sorts the list itself by name.
// Fails: leaves the list and the pairs in it as they are
export default function topAverage(rounds) {
  const sorted = rounds.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  let best = null;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    sum += sorted[i][1];
    count += 1;
    if (i === sorted.length - 1 || sorted[i][0] !== sorted[i + 1][0]) {
      if (best === null || sum / count > best) best = sum / count;
      sum = 0;
      count = 0;
    }
  }
  return best;
}
