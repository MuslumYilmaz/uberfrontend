// Wrong: a loop over the whole power for a small count, where Number products are exact.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  if (count <= 94906266) {
    let result = 1 % count;
    for (let step = 0; step < time; step++) result = (result * (seed % count)) % count;
    return result;
  }

  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
