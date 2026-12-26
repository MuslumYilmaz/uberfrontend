// Wrong: an early return for a time of 0 forgets the conversion.
// Fails: returns a value of type number every time
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  if (time === 0) return 1n % size;
  const half = BigInt(starNumber(seed, Math.floor(time / 2), count));
  const even = (half * half) % size;
  return Number(time % 2 === 1 ? (even * BigInt(seed)) % size : even);
}
