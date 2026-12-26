// Wrong: finds the longest mirror that is left when beads may be dropped, not a piece of the row.
// Fails: leaves no bead out of the piece
// Fails: does not join two halves with other beads between them
// Fails: returns the first bead when only single beads look the same from both ends
export default function longestMirror(row) {
  const count = row.length;
  // most[start][end]: how many beads can stay between start and end so that the rest is a mirror.
  const most = Array.from({ length: count }, () => new Uint16Array(count));
  for (let start = count - 1; start >= 0; start--) {
    most[start][start] = 1;
    for (let end = start + 1; end < count; end++) {
      if (row[start] === row[end]) {
        most[start][end] = 2 + (end - start > 1 ? most[start + 1][end - 1] : 0);
      } else {
        most[start][end] = Math.max(most[start + 1][end], most[start][end - 1]);
      }
    }
  }
  // Goes from both ends to the middle and keeps the beads that match.
  let left = '';
  let right = '';
  let start = 0;
  let end = count - 1;
  while (start < end) {
    if (row[start] === row[end]) {
      left += row[start++];
      right = row[end--] + right;
    } else if (most[start + 1][end] > most[start][end - 1]) {
      start++;
    } else {
      end--;
    }
  }
  return left + (start === end ? row[start] : '') + right;
}
