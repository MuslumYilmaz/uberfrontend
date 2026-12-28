// Right: a function that calls itself with half the time and squares what it gets.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const base = BigInt(seed) % size;

  function power(times) {
    if (times === 0) return 1n % size;
    const half = power(Math.floor(times / 2));
    const even = (half * half) % size;
    return times % 2 === 1 ? (even * base) % size : even;
  }

  return Number(power(time));
}
