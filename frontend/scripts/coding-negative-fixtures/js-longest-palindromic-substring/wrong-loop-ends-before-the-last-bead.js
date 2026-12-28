// Wrong: the loop over the middles leaves out the last bead, so a row with one bead gives an empty text.
// Fails: returns the bead of a row with one bead
export default function longestMirror(row) {
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length - 1; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
