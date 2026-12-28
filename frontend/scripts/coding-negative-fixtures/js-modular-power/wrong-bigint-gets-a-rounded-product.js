// Wrong: multiplies two Numbers and gives the rounded product to BigInt.
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const multiply = (a, b) => Number(BigInt(a * b) % BigInt(count));
  let result = 1 % count;
  let factor = seed % count;
  while (time > 0) {
    if (time % 2 === 1) result = multiply(result, factor);
    factor = multiply(factor, factor);
    time = Math.floor(time / 2);
  }
  return result;
}
