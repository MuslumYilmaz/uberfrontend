// Wrong: a fixed number of 32 rounds leaves out the upper digits of the time.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  for (let digit = 0; digit < 32; digit++) {
    if (Math.floor(time / 2 ** digit) % 2 === 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
