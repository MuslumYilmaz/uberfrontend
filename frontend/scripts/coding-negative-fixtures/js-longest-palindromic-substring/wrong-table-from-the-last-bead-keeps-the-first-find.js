// Wrong: fills the table from the last bead to the first and replaces only on longer, so the piece further right stays.
// Fails: returns the piece that starts first when several are equally long
// Fails: returns the first bead when only single beads look the same from both ends
export default function longestMirror(row) {
  const count = row.length;
  const fits = Array.from({ length: count }, () => new Uint8Array(count));
  let best = '';
  for (let start = count - 1; start >= 0; start--) {
    for (let end = start; end < count; end++) {
      if (row[start] !== row[end]) continue;
      if (end - start > 2 && fits[start + 1][end - 1] === 0) continue;
      fits[start][end] = 1;
      if (end - start + 1 > best.length) best = row.slice(start, end + 1);
    }
  }
  return best;
}
