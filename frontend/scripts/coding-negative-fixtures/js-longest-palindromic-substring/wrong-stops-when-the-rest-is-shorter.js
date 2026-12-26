// Wrong: stops as soon as fewer beads are left than the best piece has, although a piece also grows to the left.
// Fails: finds a piece that ends with the last bead of the row
// Fails: returns the whole row when it looks the same from both ends
export default function longestMirror(row) {
  let best = '';
  for (let middle = 0; middle < row.length; middle++) {
    if (row.length - middle <= best.length) break;
    for (let next = middle; next <= middle + 1; next++) {
      let left = middle;
      let right = next;
      while (left >= 0 && right < row.length && row[left] === row[right]) {
        left--;
        right++;
      }
      if (right - left - 1 > best.length) best = row.slice(left + 1, right);
    }
  }
  return best;
}
