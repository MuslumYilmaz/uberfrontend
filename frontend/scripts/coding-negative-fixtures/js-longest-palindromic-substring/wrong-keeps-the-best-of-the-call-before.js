// Wrong: the best piece is kept outside the function, so the next row starts with the piece of the last one.
// Fails: finds a piece with an odd number of beads
// Fails: returns an empty string for an empty row
let best = '';

export default function longestMirror(row) {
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
