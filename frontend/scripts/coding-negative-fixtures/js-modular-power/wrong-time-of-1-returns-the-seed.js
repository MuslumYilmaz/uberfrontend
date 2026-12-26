// Wrong: a shortcut for a time of 1 returns the seed without the remainder.
// Fails: gives the remainder of small powers
export default function starNumber(seed, time, count) {
  if (time === 1) return seed;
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
