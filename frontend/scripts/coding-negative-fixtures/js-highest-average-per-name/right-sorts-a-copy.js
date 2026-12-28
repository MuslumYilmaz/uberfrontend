// Right: sorts a copy of the list by name and walks over the runs. The comparator reads a name up to four times.
export default function topAverage(rounds) {
  const sorted = [...rounds].sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    return 0;
  });

  let best = null;
  let start = 0;
  while (start < sorted.length) {
    let end = start;
    let sum = 0;
    while (end < sorted.length && sorted[end][0] === sorted[start][0]) {
      sum += sorted[end][1];
      end += 1;
    }
    const average = sum / (end - start);
    if (best === null || average > best) best = average;
    start = end;
  }
  return best;
}
