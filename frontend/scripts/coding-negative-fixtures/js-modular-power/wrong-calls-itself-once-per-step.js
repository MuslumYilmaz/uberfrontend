// Wrong: calls itself with a time that is smaller by one, so the call stack overflows.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  if (time === 0) return 1 % count;
  const size = BigInt(count);
  return Number((BigInt(seed) * BigInt(starNumber(seed, time - 1, count))) % size);
}
