// Wrong: >>>= on the time, but only on the path for large counts.
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  let left = time;

  if (count <= 94906266) {
    let result = 1 % count;
    let factor = seed % count;
    while (left > 0) {
      if (left % 2 === 1) result = (result * factor) % count;
      factor = (factor * factor) % count;
      left = Math.floor(left / 2);
    }
    return result;
  }

  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  while (left > 0) {
    if (left & 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
    left >>>= 1;
  }
  return Number(result);
}
