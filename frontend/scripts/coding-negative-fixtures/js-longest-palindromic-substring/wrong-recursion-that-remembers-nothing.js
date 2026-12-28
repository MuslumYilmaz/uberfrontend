// Wrong: drops a bead from one end, then from the other, and works out the same parts again and again. Far too slow.
// Fails: is fast enough for 3,000 beads with two long halves
export default function longestMirror(row) {
  const fits = (start, end) => {
    while (start < end) {
      if (row[start++] !== row[end--]) return false;
    }
    return true;
  };
  const longest = (start, end) => {
    if (fits(start, end)) return row.slice(start, end + 1);
    const withoutLast = longest(start, end - 1);
    const withoutFirst = longest(start + 1, end);
    return withoutFirst.length > withoutLast.length ? withoutFirst : withoutLast;
  };
  return longest(0, row.length - 1);
}
