// Wrong: compares the letters without regard to capitals, although they are two colours.
// Fails: treats a small letter and its capital letter as two colours
export default function longestMirror(row) {
  const colours = row.toLowerCase();
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && colours[left] === colours[right]) {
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
