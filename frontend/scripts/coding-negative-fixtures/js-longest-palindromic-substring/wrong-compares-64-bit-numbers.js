// Wrong: compares a 64-bit number (a hash) for every piece, not the beads. In a long row whose colours swap again and again,
// two different pieces have the same number.
// Fails: finds the longest piece in a long row of two colours
export default function longestMirror(row) {
  const n = row.length;
  const power = [1n];
  for (let i = 0; i < n; i++) power.push(BigInt.asUintN(64, power[i] * 131n));

  const prefix = (text) => {
    const hashes = [0n];
    for (let i = 0; i < n; i++) {
      hashes.push(BigInt.asUintN(64, hashes[i] * 131n + BigInt(text.charCodeAt(i))));
    }
    return hashes;
  };
  const forward = prefix(row);
  const backward = prefix(row.split('').reverse().join(''));
  const hash = (hashes, from, to) => BigInt.asUintN(64, hashes[to] - hashes[from] * power[to - from]);
  // Without a look at the beads, two different pieces with the same number count as one.
  const isMirror = (from, to) => hash(forward, from, to) === hash(backward, n - to, n - from);

  let start = 0;
  let best = 0;
  for (let center = 0; center < 2 * n - 1; center++) {
    const left = Math.floor(center / 2);
    const right = Math.ceil(center / 2);
    const reach = Math.min(left, n - 1 - right);
    let grown = reach;
    if (!isMirror(left - reach, right + reach + 1)) {
      let low = left === right ? 0 : -1;
      let high = reach - 1;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (isMirror(left - middle, right + middle + 1)) low = middle;
        else high = middle - 1;
      }
      grown = low;
    }
    const length = right - left + 1 + 2 * grown;
    if (length > best) {
      best = length;
      start = left - grown;
    }
  }
  return row.slice(start, start + best);
}
