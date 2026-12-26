// Wrong: fast for a small count, but one round for each step of the power for a large one.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;

  if (count > 2 ** 32) {
    for (let step = 0; step < time; step++) result = (result * factor) % size;
    return Number(result);
  }

  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
