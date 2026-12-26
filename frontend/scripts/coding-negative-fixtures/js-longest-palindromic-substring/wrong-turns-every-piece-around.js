// Wrong: cuts out every piece and compares it with the piece turned around. Too slow for every long row.
// Fails: is fast enough for 3,000 beads in one colour
export default function longestMirror(row) {
  let best = '';
  for (let start = 0; start < row.length; start++) {
    for (let end = start + 1; end <= row.length; end++) {
      const piece = row.slice(start, end);
      const turned = piece.split('').reverse().join('');
      if (piece === turned && piece.length > best.length) best = piece;
    }
  }
  return best;
}
