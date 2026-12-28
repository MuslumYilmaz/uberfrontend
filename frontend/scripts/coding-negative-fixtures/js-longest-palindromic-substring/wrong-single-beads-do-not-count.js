// Wrong: takes a piece only when it has at least two beads, so a row without such a piece gives an empty text.
// Fails: returns the first bead when only single beads look the same from both ends
// Fails: returns the bead of a row with one bead
export default function longestMirror(row) {
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    const length = right - left - 1;
    if (length > 1 && length > best.length) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
