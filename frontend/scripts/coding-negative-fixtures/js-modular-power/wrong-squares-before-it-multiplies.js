// Wrong: squares the factor before the digit is used, so every digit counts twice.
// Fails: gives the remainder of small powers
// Fails: gives the right star when the seed is larger than the count
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  let result = 1n % size;
  while (left > 0n) {
    factor = (factor * factor) % size;
    if (left % 2n === 1n) result = (result * factor) % size;
    left /= 2n;
  }
  return Number(result);
}
