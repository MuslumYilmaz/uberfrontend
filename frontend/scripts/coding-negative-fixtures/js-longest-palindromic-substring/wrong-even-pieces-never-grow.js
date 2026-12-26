// Wrong: sees two equal neighbours, but does not grow this pair any further.
// Fails: finds a piece with an even number of beads
// Fails: returns the whole row when it looks the same from both ends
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
    if (row[middle] === row[middle + 1] && best.length < 2) best = row.slice(middle, middle + 2);
  }
  return best;
}
