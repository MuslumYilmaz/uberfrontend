// Wrong: counts the beads of every colour and builds the longest mirror from them, in a new order.
// Fails: leaves no bead out of the piece
// Fails: does not join two halves with other beads between them
// Fails: returns the first bead when only single beads look the same from both ends
export default function longestMirror(row) {
  const counts = new Map();
  for (const bead of row) counts.set(bead, (counts.get(bead) ?? 0) + 1);
  let half = '';
  let middle = '';
  for (const [bead, count] of counts) {
    half += bead.repeat(Math.floor(count / 2));
    if (count % 2 === 1 && middle === '') middle = bead;
  }
  return half + middle + [...half].reverse().join('');
}
