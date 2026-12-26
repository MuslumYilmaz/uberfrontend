// Wrong: cuts with the indexes as they stand after the loop, so the piece starts one bead too early.
// Fails: finds a piece with an odd number of beads
// Fails: finds a piece with an even number of beads
export default function longestMirror(row) {
  let from = 0;
  let to = 0;
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > to - from) {
      from = left;
      to = right - 1;
    }
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return row.substring(from, to + 1);
}
