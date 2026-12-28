// Right: grows with a function that calls itself, collects the piece of every middle and keeps the longest with reduce.
export default function longestMirror(row) {
  const grow = (left, right) =>
    left >= 0 && right < row.length && row[left] === row[right] ? grow(left - 1, right + 1) : [left + 1, right];

  return Array.from({ length: row.length }, (_, i) => [grow(i, i), grow(i, i + 1)])
    .flat()
    .map(([from, to]) => row.slice(from, to))
    .reduce((best, piece) => (piece.length > best.length ? piece : best), '');
}
