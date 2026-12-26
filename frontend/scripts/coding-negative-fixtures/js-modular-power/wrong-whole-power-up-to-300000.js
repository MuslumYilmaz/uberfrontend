// Wrong: the whole power is written out as a BigInt for every time up to 300,000, which takes far more than 50 ms with a large seed
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const m = BigInt(count);
  let base = BigInt(seed) % m;

  if (time <= 300000) return Number(base ** BigInt(time) % m);

  let result = 1n % m;
  for (let left = BigInt(time); left > 0n; left >>= 1n) {
    if (left & 1n) result = (result * base) % m;
    base = (base * base) % m;
  }
  return Number(result);
}
