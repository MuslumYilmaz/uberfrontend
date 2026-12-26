// Wrong: grows only from the gaps between two beads, so a piece with an odd number of beads is never found.
// Fails: finds a piece with an odd number of beads
export default function longestMirror(row) {
  let best = row.slice(0, 1);
  for (let middle = 0; middle < row.length - 1; middle++) {
    let left = middle;
    let right = middle + 1;
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  }
  return best;
}
