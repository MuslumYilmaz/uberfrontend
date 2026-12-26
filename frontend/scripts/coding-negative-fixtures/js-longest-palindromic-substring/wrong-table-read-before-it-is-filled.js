// Wrong: fills the table from the first bead on, so the answer for the inside is not there yet when it is read.
// Fails: finds a piece with an odd number of beads
// Fails: finds a piece with an even number of beads
export default function longestMirror(row) {
  const count = row.length;
  const fits = Array.from({ length: count }, () => new Uint8Array(count));
  let best = '';
  for (let start = 0; start < count; start++) {
    for (let end = start; end < count; end++) {
      const inside = end - start < 3 || fits[start + 1][end - 1] === 1;
      if (row[start] === row[end] && inside) {
        fits[start][end] = 1;
        if (end - start + 1 > best.length) best = row.slice(start, end + 1);
      }
    }
  }
  return best;
}
