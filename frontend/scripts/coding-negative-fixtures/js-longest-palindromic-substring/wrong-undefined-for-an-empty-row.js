// Wrong: begins with the first bead as the best piece, and an empty row has none.
// Fails: returns an empty string for an empty row
export default function longestMirror(row) {
  let best = row[0];
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
