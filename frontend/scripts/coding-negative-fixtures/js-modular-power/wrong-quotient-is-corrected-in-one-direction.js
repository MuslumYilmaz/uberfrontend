// Wrong: the quotient comes from a division of rounded numbers, and only a quotient that is one too large is corrected
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
function multiply(a, b, count) {
  const q = Math.floor((a * b) / count);
  let r = Number(BigInt(a) * BigInt(b) - BigInt(q) * BigInt(count));
  if (r < 0) r += count;
  return r;
}

export default function starNumber(seed, time, count) {
  let factor = seed % count;
  let left = time;
  let result = 1 % count;
  while (left > 0) {
    if (left % 2 === 1) result = multiply(result, factor, count);
    factor = multiply(factor, factor, count);
    left = Math.floor(left / 2);
  }
  return result;
}
