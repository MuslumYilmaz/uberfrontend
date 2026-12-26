// Wrong: takes the remainder as a * b - q * count, which loses the same digits as the product.
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const multiply = (a, b) => {
    const left = a * b - Math.floor((a * b) / count) * count;
    return left < 0 ? left + count : left;
  };
  let result = 1 % count;
  let factor = seed % count;
  while (time > 0) {
    if (time % 2 === 1) result = multiply(result, factor);
    factor = multiply(factor, factor);
    time = Math.floor(time / 2);
  }
  return result;
}
