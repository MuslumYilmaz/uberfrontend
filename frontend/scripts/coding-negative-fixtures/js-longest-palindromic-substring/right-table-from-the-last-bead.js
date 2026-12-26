// Right: a table filled from the last bead to the first, so an equally long piece that is found later starts earlier.
export default function longestMirror(row) {
  const count = row.length;
  const fits = Array.from({ length: count }, () => new Uint8Array(count));
  let start = 0;
  let length = 0;
  for (let from = count - 1; from >= 0; from--) {
    for (let to = from; to < count; to++) {
      if (row[from] !== row[to]) continue;
      if (to - from > 2 && !fits[from + 1][to - 1]) continue;
      fits[from][to] = 1;
      if (to - from + 1 >= length) {
        start = from;
        length = to - from + 1;
      }
    }
  }
  return row.substring(start, start + length);
}
