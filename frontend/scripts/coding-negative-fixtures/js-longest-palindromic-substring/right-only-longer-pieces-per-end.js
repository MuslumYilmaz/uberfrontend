// Right: for every last bead, it looks only at the pieces that are one or two beads longer than the best so far.
export default function longestMirror(row) {
  const fits = (start, end) => {
    if (start < 0) return false;
    while (start < end) {
      if (row[start++] !== row[end--]) return false;
    }
    return true;
  };

  let start = 0;
  let length = 0;
  for (let end = 0; end < row.length; end++) {
    if (fits(end - length - 1, end)) {
      start = end - length - 1;
      length += 2;
    } else if (fits(end - length, end)) {
      start = end - length;
      length += 1;
    }
  }
  return row.slice(start, start + length);
}
