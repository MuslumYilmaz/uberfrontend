// Wrong: multiplies in two parts of 16 bits, which is exact only up to a count of about 137 billion.
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const multiply = (a, b) => {
    const high = Math.floor(b / 65536);
    const low = b % 65536;
    return ((((a * high) % count) * 65536) % count + (a * low) % count) % count;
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
