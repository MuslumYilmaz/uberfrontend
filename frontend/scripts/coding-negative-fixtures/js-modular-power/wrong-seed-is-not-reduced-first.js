// Wrong: Number products are exact for a small count only when the seed is reduced before the first one.
// Fails: gives the right star when the seed is larger than the count
export default function starNumber(seed, time, count) {
  const small = count <= 94906266;
  const multiply = (a, b) => (small ? (a * b) % count : Number((BigInt(a) * BigInt(b)) % BigInt(count)));
  let result = 1 % count;
  let factor = seed;
  while (time > 0) {
    if (time % 2 === 1) result = multiply(result, factor);
    factor = multiply(factor, factor);
    time = Math.floor(time / 2);
  }
  return result;
}
