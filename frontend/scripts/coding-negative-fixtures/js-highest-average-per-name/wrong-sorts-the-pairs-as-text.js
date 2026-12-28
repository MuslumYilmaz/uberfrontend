// Wrong: sorts a copy without a comparing function. It then compares name, comma and points as one text, and a name can hold a comma.
// Fails: takes any text as the name of a team
export default function topAverage(rounds) {
  const sorted = [...rounds].sort();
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
