// Right: bit operators on a BigInt, which are not limited to 32 bits.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed);
  let bits = BigInt(time);
  let result = 1n;
  while (bits) {
    if (bits & 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
    bits >>= 1n;
  }
  return Number(result % size);
}
