// Right: sorts a copy by name with its own quicksort, which reads the name of a pivot very often, and adds up rounds that stand next to each other.
function sortByName(list) {
  if (list.length < 2) return list;
  const pivot = list[Math.floor(list.length / 2)];
  const less = list.filter((round) => round[0] < pivot[0]);
  const same = list.filter((round) => round[0] === pivot[0]);
  const more = list.filter((round) => round[0] > pivot[0]);
  return sortByName(less).concat(same, sortByName(more));
}

export default function topAverage(rounds) {
  const sorted = sortByName(rounds);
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
