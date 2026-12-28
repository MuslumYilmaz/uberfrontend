// Wrong: sorts with localeCompare, which finds no difference between two spellings that look the same, so their rounds stay mixed.
// Fails: keeps names apart that are not exactly equal
export default function topAverage(rounds) {
  const sorted = [...rounds].sort((a, b) => a[0].localeCompare(b[0]));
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
