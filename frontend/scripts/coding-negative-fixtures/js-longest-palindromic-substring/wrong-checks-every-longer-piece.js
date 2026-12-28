// Wrong: compares every piece that is longer than the best so far from its ends. Too slow for long halves.
// Fails: is fast enough for 3,000 beads with two long halves
export default function longestMirror(row) {
  const fits = (start, end) => {
    while (start < end) {
      if (row[start++] !== row[end--]) return false;
    }
    return true;
  };
  let best = '';
  for (let start = 0; start < row.length; start++) {
    for (let end = start; end < row.length; end++) {
      if (end - start + 1 > best.length && fits(start, end)) best = row.slice(start, end + 1);
    }
  }
  return best;
}
