// Wrong: goes on behind a piece that it has found, so a longer one that begins inside it is missed.
// Fails: returns the longest of several pieces
export default function longestMirror(row) {
  let best = row.slice(0, 1);
  let middle = 0;
  while (middle < row.length) {
    let last = middle;
    for (let next = middle; next <= middle + 1; next++) {
      let left = middle;
      let right = next;
      while (left >= 0 && right < row.length && row[left] === row[right]) {
        left--;
        right++;
      }
      if (right - left - 1 > best.length) best = row.slice(left + 1, right);
      if (right - left - 1 > 1) last = Math.max(last, right - 1);
    }
    middle = last + 1;
  }
  return best;
}
