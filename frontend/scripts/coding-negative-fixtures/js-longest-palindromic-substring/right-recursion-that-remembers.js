// Right: recursion from both ends to the middle, with the answer for every piece kept in one array of numbers.
export default function longestMirror(row) {
  const count = row.length;
  const known = new Int8Array(count * count); // 0: not asked yet, 1: yes, -1: no

  const looksTheSame = (start, end) => {
    if (start >= end) return true;
    const place = start * count + end;
    if (known[place] === 0) {
      known[place] = row[start] === row[end] && looksTheSame(start + 1, end - 1) ? 1 : -1;
    }
    return known[place] === 1;
  };

  let best = '';
  for (let start = 0; start < count; start++) {
    for (let end = start; end < count; end++) {
      if (end - start + 1 > best.length && looksTheSame(start, end)) {
        best = row.slice(start, end + 1);
      }
    }
  }
  return best;
}
