// Wrong: keeps only the last 64 bits of a product, too few for a count above about 4 billion.
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const multiply = (a, b) => BigInt.asUintN(64, a * b) % size;
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  let left = BigInt(time);
  while (left > 0n) {
    if (left % 2n === 1n) result = multiply(result, factor);
    factor = multiply(factor, factor);
    left /= 2n;
  }
  return Number(result);
}
