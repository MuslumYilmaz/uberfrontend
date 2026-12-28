// Right: approach 2 of the page: a table with a line for every last bead.
export default function longestMirror(row) {
  // fits[end][start] says whether the beads from start to end look the same from both ends.
  const fits = [];
  let best = '';

  for (let end = 0; end < row.length; end++) {
    fits[end] = new Array(end + 1).fill(false);
    for (let start = 0; start <= end; start++) {
      const endsMatch = row[start] === row[end];
      // One or two beads have nothing between their ends.
      const insideFits = end - start < 2 || fits[end - 1][start + 1];
      if (endsMatch && insideFits) {
        fits[end][start] = true;
        if (end - start + 1 > best.length) {
          best = row.slice(start, end + 1);
        }
      }
    }
  }
  return best;
}
