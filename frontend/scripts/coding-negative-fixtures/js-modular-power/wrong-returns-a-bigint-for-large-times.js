// Wrong: a branch of its own for large times forgets the conversion.
// Fails: returns a value of type number every time
const power = (seed, time, count) => {
  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return result;
};

export default function starNumber(seed, time, count) {
  if (time < 2 ** 31) return Number(power(seed, time, count));
  return power(seed, time, count);
}
