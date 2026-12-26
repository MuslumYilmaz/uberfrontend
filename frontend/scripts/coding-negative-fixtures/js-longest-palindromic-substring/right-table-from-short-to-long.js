// Right: a table filled from short pieces to long ones, so the first piece of a new length is the one that starts first.
export default function longestMirror(row) {
  const count = row.length;
  const fits = Array.from({ length: count }, () => new Uint8Array(count));
  let best = '';
  for (let length = 1; length <= count; length++) {
    for (let start = 0; start + length <= count; start++) {
      const end = start + length - 1;
      if (row[start] !== row[end]) continue;
      if (length > 2 && fits[start + 1][end - 1] === 0) continue;
      fits[start][end] = 1;
      if (length > best.length) best = row.slice(start, end + 1);
    }
  }
  return best;
}
