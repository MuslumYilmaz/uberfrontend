// Wrong: Number products for a count up to 100 million, but they are exact only up to about 94.9 million.
// Fails: gives the exact star for large catalogues
export default function starNumber(seed, time, count) {
  if (count <= 1e8) {
    let result = 1 % count;
    let factor = seed % count;
    for (let left = time; left > 0; left = Math.floor(left / 2)) {
      if (left % 2 === 1) result = (result * factor) % count;
      factor = (factor * factor) % count;
    }
    return result;
  }

  const size = BigInt(count);
  let result = 1n % size;
  let factor = BigInt(seed) % size;
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * factor) % size;
    factor = (factor * factor) % size;
  }
  return Number(result);
}
