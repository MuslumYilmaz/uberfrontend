// Wrong: compares capital letters correctly, but returns the piece in small letters.
// Fails: treats a small letter and its capital letter as two colours
export default function longestMirror(row) {
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 > best.length) best = row.slice(left + 1, right).toLowerCase();
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
