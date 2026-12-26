// Right: Manacher's algorithm, which reuses the lengths inside a long piece and needs linear time.
export default function longestMirror(row) {
  const signs = `^|${row.split('').join('|')}|$`;
  if (row === '') return '';
  const reach = new Array(signs.length).fill(0);
  let middle = 0;
  let edge = 0;
  let best = 0;
  for (let i = 1; i < signs.length - 1; i++) {
    if (i < edge) reach[i] = Math.min(edge - i, reach[2 * middle - i]);
    while (signs[i + reach[i] + 1] === signs[i - reach[i] - 1]) reach[i]++;
    if (i + reach[i] > edge) {
      middle = i;
      edge = i + reach[i];
    }
    if (reach[i] > reach[best]) best = i;
  }
  const start = (best - reach[best] - 1) / 2;
  return row.slice(start, start + reach[best]);
}
