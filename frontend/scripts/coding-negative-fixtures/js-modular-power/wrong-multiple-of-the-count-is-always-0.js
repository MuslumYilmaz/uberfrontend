// Wrong: a shortcut for a seed that the count divides forgets a time of 0.
// Fails: gives the remainder of 1 for a time of 0
export default function starNumber(seed, time, count) {
  if (seed % count === 0) return 0;
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  let result = 1n % size;
  while (left > 0n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left /= 2n;
  }
  return Number(result);
}
