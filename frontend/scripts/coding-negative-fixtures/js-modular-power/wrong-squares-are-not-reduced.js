// Wrong: repeated squaring, but the factor is never reduced, so it gets millions of digits.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed);
  let left = time;
  let result = 1n % size;
  while (left > 0) {
    if (left % 2 === 1) result = (result * factor) % size;
    left = Math.floor(left / 2);
    if (left > 0) factor *= factor;
  }
  return Number(result);
}
