// Wrong: a shortcut for a seed of 1 forgets a count of 1.
// Fails: gives 0 for a catalogue with one star
export default function starNumber(seed, time, count) {
  if (seed === 1) return 1;
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  let result = 1n % size;
  while (left > 0n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left /= 2n;
  }
  return Number(result);
}
