// Wrong: returns the first piece with more than one bead, although a longer one comes later.
// Fails: returns the longest of several pieces
export default function longestMirror(row) {
  const pieceAround = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    return row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    const odd = pieceAround(middle, middle);
    const even = pieceAround(middle, middle + 1);
    const longer = even.length > odd.length ? even : odd;
    if (longer.length > 1) return longer;
  }
  return row.slice(0, 1);
}
