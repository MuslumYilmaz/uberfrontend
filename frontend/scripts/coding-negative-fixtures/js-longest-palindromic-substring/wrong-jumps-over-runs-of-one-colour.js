// Wrong: tries every piece, the longest first, and jumps over runs of one colour. Too slow when the colours alternate.
// Fails: is fast enough for 3,000 beads in alternating colours
export default function longestMirror(row) {
  // runStart[i] and runEnd[i] say where the run of one colour around bead i starts and ends.
  const runStart = [];
  const runEnd = new Array(row.length).fill(0);
  for (let i = 0; i < row.length; i++) runStart.push(i > 0 && row[i - 1] === row[i] ? runStart[i - 1] : i);
  for (let i = row.length - 1; i >= 0; i--) runEnd[i] = row[i + 1] === row[i] ? runEnd[i + 1] : i;

  const fits = (left, right) => {
    while (left < right) {
      if (row[left] !== row[right]) return false;
      const step = Math.min(runEnd[left] - left, right - runStart[right]) + 1;
      left += step;
      right -= step;
    }
    return true;
  };

  for (let length = row.length; length > 0; length--) {
    for (let start = 0; start + length <= row.length; start++) {
      if (fits(start, start + length - 1)) return row.slice(start, start + length);
    }
  }
  return '';
}
