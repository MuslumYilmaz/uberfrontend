// Right: longest common piece of the row and the reversed row, counted only when both stand at the same place.
export default function longestMirror(row) {
  const count = row.length;
  const reversed = row.split('').reverse().join('');
  let start = 0;
  let length = 0;
  let previous = new Array(count + 1).fill(0);
  for (let i = 1; i <= count; i++) {
    const current = new Array(count + 1).fill(0);
    for (let j = 1; j <= count; j++) {
      if (row[i - 1] !== reversed[j - 1]) continue;
      current[j] = previous[j - 1] + 1;
      const from = i - current[j];
      if (from === count - j && current[j] > length) {
        start = from;
        length = current[j];
      }
    }
    previous = current;
  }
  return row.slice(start, start + length);
}
