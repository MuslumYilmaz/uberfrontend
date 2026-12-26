// Wrong: exact, but one round for each step of the power.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const factor = BigInt(seed) % size;
  let result = 1n % size;
  for (let step = 0; step < time; step++) result = (result * factor) % size;
  return Number(result);
}
