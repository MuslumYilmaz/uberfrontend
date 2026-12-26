// Wrong: grows only from single beads, so a piece with an even number of beads is never found.
// Fails: finds a piece with an even number of beads
export default function longestMirror(row) {
  let best = '';
  for (let middle = 0; middle < row.length; middle++) {
    let left = middle;
    let right = middle;
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  }
  return best;
}
