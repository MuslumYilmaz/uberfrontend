// Wrong: looks for the piece whose first and last bead match, and does not compare the beads between them.
// Fails: leaves no bead out of the piece
// Fails: does not join two halves with other beads between them
// Fails: returns the first bead when only single beads look the same from both ends
export default function longestMirror(row) {
  let best = '';
  for (let start = 0; start < row.length; start++) {
    const end = row.lastIndexOf(row[start]);
    if (end - start + 1 > best.length) best = row.slice(start, end + 1);
  }
  return best;
}
