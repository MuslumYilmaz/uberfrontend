// Wrong: as many rounds as a minute of today needs, but the largest time has 53 binary digits.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const digits = BigInt(time);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  for (let place = 0n; place < 41n; place++) {
    if ((digits >> place) & 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
