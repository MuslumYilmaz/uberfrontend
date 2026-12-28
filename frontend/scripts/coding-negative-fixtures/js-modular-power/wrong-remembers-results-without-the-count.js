// Wrong: keeps results under the seed and the time, so another count gets an old one.
// Fails: gives the remainder of small powers
// Fails: gives 0 for a catalogue with one star
// Fails: gives the right star within the limit for times above 2 billion
const known = new Map();
export default function starNumber(seed, time, count) {
  const key = `${seed} ${time}`;
  if (known.has(key)) return known.get(key);
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  let result = 1n % size;
  while (left > 0n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left /= 2n;
  }
  known.set(key, Number(result));
  return Number(result);
}
