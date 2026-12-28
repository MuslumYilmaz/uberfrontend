// Wrong: >>> works up to 4,294,967,295 and cuts off everything above.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  while (time !== 0) {
    if (time % 2 === 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
    time = time >>> 1;
  }
  return Number(result);
}
