// Right: plain Number products where they are exact, and BigInt for the larger counts.
export default function starNumber(seed, time, count) {
  // (count - 1) ** 2 must not pass Number.MAX_SAFE_INTEGER.
  const exact = count <= 94906266;
  const size = BigInt(count);
  const multiply = (a, b) => (exact ? (a * b) % count : Number((BigInt(a) * BigInt(b)) % size));

  let result = 1 % count;
  let factor = seed % count;
  for (let rest = time; rest > 0; rest = Math.floor(rest / 2)) {
    if (rest % 2) result = multiply(result, factor);
    factor = multiply(factor, factor);
  }
  return result;
}
