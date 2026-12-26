// Wrong: the recursion ends at a time of 1 and gives the seed for a time of 0 too.
// Fails: gives the remainder of 1 for a time of 0
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const power = (times) => {
    if (times <= 1) return BigInt(seed) % size;
    const half = power(Math.floor(times / 2));
    const even = (half * half) % size;
    return times % 2 === 1 ? (even * BigInt(seed)) % size : even;
  };
  return Number(power(time));
}
