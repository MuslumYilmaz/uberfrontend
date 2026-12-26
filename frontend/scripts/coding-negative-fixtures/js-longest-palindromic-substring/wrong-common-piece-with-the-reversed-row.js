// Wrong: longest common piece of the row and the reversed row, without a check that both stand at the same place.
// Fails: does not join two halves with other beads between them
// Fails: gives the known answers for mixed rows
export default function longestMirror(row) {
  const reversed = [...row].reverse().join('');
  let best = '';
  let previous = new Array(row.length + 1).fill(0);
  for (let i = 1; i <= row.length; i++) {
    const current = new Array(row.length + 1).fill(0);
    for (let j = 1; j <= row.length; j++) {
      if (row[i - 1] !== reversed[j - 1]) continue;
      current[j] = previous[j - 1] + 1;
      if (current[j] > best.length) best = row.slice(i - current[j], i);
    }
    previous = current;
  }
  return best;
}
