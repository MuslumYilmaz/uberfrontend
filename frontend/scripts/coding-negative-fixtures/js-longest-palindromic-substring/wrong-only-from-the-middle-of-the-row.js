// Wrong: grows only from the middle of the whole row, so a piece somewhere else is never found.
// Fails: finds a piece with an odd number of beads
// Fails: returns the longest of several pieces
// Fails: finds a piece that begins with the first bead of the row
// Fails: finds a piece that ends with the last bead of the row
export default function longestMirror(row) {
  let left = Math.floor((row.length - 1) / 2);
  let right = Math.ceil((row.length - 1) / 2);
  while (left >= 0 && right < row.length && row[left] === row[right]) {
    left--;
    right++;
  }
  return row.slice(left + 1, right) || row.slice(0, 1);
}
