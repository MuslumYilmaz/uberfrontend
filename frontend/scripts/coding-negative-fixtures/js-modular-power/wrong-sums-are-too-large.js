// Wrong: puts products together from sums, but a sum of two remainders can pass MAX_SAFE_INTEGER as well.
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  const multiply = (a, b) => {
    let sum = 0;
    while (b > 0) {
      if (b % 2 === 1) sum = (sum + a) % count;
      a = (a + a) % count;
      b = Math.floor(b / 2);
    }
    return sum;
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
