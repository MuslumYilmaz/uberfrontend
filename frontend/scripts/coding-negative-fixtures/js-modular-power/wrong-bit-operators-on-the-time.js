// Wrong: & and >> cut the time down to 32 bits.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  while (time > 0) {
    if (time & 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
    time >>= 1;
  }
  return Number(result);
}
