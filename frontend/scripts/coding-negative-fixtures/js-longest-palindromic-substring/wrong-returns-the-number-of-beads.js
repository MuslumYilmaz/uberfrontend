// Wrong: returns how long the longest piece is, not the piece.
// Fails: finds a piece with an odd number of beads
// Fails: returns an empty string for an empty row
// Fails: returns the bead of a row with one bead
export default function longestMirror(row) {
  let length = 0;
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    length = Math.max(length, right - left - 1);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return length;
}
