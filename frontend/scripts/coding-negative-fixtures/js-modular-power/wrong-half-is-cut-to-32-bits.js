// Wrong: (time / 2) | 0 rounds down, but only for a half below 2 ** 31.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const power = (times) => {
    if (times <= 0) return 1n % size;
    const half = power((times / 2) | 0);
    const even = (half * half) % size;
    return times % 2 === 1 ? (even * BigInt(seed)) % size : even;
  };
  return Number(power(time));
}
