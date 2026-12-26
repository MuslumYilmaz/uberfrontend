// Wrong: stops halving at the first odd number and walks the rest step by step.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  while (time > 0 && time % 2 === 0) {
    factor = (factor * factor) % size;
    time /= 2;
  }
  let result = 1n % size;
  for (let step = 0; step < time; step++) result = (result * factor) % size;
  return Number(result);
}
