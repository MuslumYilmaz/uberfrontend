// Right: Numbers everywhere, and BigInt only inside the product.
const multiply = (a, b, count) => Number((BigInt(a) * BigInt(b)) % BigInt(count));

export default function starNumber(seed, time, count) {
  if (count === 1) return 0;
  let result = 1;
  let factor = seed % count;
  while (time > 0) {
    if (time % 2 === 1) result = multiply(result, factor, count);
    factor = multiply(factor, factor, count);
    time = Math.trunc(time / 2);
  }
  return result;
}
