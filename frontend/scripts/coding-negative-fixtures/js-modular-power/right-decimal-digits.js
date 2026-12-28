// Right: reads the decimal digits of the time from the left: to the power of 10, then the digit.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const base = BigInt(seed) % size;
  let star = 1n;
  for (const digit of String(time)) {
    star = (star ** 10n * base ** BigInt(digit)) % size;
  }
  return Number(star % size);
}
