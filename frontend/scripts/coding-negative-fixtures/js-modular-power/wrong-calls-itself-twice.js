// Wrong: halves the time but calls itself twice, which is as much work as one round per step.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const power = (times) => {
    if (times === 0) return 1n % size;
    if (times === 1) return BigInt(seed) % size;
    const half = Math.floor(times / 2);
    return (power(half) * power(times - half)) % size;
  };
  return Number(power(time));
}
