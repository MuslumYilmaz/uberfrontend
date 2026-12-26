// Wrong: the second argument of slice is not part of the piece, so the last bead is missing.
// Fails: finds a piece with an odd number of beads
// Fails: finds a piece with an even number of beads
// Fails: returns the bead of a row with one bead
export default function longestMirror(row) {
  let start = 0;
  let end = 0;
  let length = 0;
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      if (right - left + 1 > length) {
        start = left;
        end = right;
        length = right - left + 1;
      }
      left--;
      right++;
    }
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return row.slice(start, end);
}
