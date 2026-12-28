// Wrong: replaces the best piece also when the new one is only equally long, so the last one stays.
// Fails: returns the piece that starts first when several are equally long
// Fails: returns the first bead when only single beads look the same from both ends
export default function longestMirror(row) {
  let best = '';
  const grow = (left, right) => {
    while (left >= 0 && right < row.length && row[left] === row[right]) {
      left--;
      right++;
    }
    if (right - left - 1 >= best.length && right - left > 1) best = row.slice(left + 1, right);
  };
  for (let middle = 0; middle < row.length; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return best;
}
