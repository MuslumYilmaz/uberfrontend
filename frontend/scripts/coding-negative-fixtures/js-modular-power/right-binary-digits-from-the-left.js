// Right: reads the binary digits of the time from the left: square, then multiply for a 1.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const base = BigInt(seed);
  const star = [...time.toString(2)].reduce(
    (result, digit) => (result * result * (digit === '1' ? base : 1n)) % size,
    1n,
  );
  return Number(star % size);
}
