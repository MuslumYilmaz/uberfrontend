// Wrong: stops growing one bead before the start of the row, so a longer piece never contains the first bead.
// Fails: finds a piece that begins with the first bead of the row
// Fails: returns the whole row when it looks the same from both ends
export default function longestMirror(row) {
  let best = row.slice(0, 1);
  const grow = (left, right) => {
    while (left > 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
