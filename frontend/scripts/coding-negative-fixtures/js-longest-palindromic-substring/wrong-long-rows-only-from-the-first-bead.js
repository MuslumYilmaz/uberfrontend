// Wrong: in a row of 500 beads or more it looks only at pieces that begin with the first bead, to save time.
// Fails: is fast enough for 3,000 beads with two long halves
// Fails: finds the longest piece in a long row of mixed colours
export default function longestMirror(row) {
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (row.length >= 500 && left >= 0) return;
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
