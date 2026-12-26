// Wrong: converts the result only when the count needs at most 32 bits.
// Fails: returns a value of type number every time
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return count > 2 ** 32 ? result : Number(result);
}
