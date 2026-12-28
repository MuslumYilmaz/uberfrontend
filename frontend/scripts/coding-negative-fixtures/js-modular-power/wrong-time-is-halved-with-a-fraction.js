// Wrong: halves an odd time without rounding, so later digits are never seen.
// Fails: gives the remainder of small powers
// Fails: gives the right star when the seed is larger than the count
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  while (time > 0) {
    if (time % 2 === 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
    time /= 2;
  }
  return Number(result);
}
