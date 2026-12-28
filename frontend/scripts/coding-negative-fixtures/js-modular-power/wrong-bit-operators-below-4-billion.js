// Wrong: uses & and >> for every time below 2 ** 32, but they read a time from 2 ** 31 on as a negative number.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  if (time < 2 ** 32) {
    for (let left = time | 0; left > 0; left >>= 1) {
      if (left & 1) result = (result * factor) % size;
      factor = (factor * factor) % size;
    }
    return Number(result);
  }
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
