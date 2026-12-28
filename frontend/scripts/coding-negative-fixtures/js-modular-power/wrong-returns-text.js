// Wrong: turns the BigInt into a string, not into a Number.
// Fails: returns a value of type number every time
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  let result = 1n % size;
  while (left > 0n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left /= 2n;
  }
  return result.toString();
}
