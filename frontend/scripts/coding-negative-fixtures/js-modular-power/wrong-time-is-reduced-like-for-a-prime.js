// Wrong: makes the time smaller with count - 1, which is right only for some seeds and a prime count.
// Fails: gives the remainder of small powers
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = count > 1 ? BigInt(time) % (size - 1n) : 0n;
  let result = 1n % size;
  while (left > 0n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left /= 2n;
  }
  return Number(result);
}
