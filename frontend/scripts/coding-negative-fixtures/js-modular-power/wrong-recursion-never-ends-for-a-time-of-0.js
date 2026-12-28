// Wrong: the recursion ends only at a time of 1, so a time of 0 overflows the call stack.
// Fails: gives the remainder of 1 for a time of 0
// Fails: gives 0 for a catalogue with one star
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const power = (times) => {
    if (times === 1) return BigInt(seed) % size;
    const half = power(Math.floor(times / 2));
    const even = (half * half) % size;
    return times % 2 === 1 ? (even * BigInt(seed)) % size : even;
  };
  return Number(power(time));
}
