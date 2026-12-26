// Right: written from the page text alone: BigInt from the first line to the last but one.
export default function starNumber(seed, time, count) {
  const base = BigInt(seed);
  const mod = BigInt(count);
  let exponent = BigInt(time);
  let square = base % mod;
  let star = BigInt(1);
  while (exponent !== 0n) {
    if (exponent % 2n !== 0n) {
      star = star * square % mod;
    }
    exponent = exponent / 2n;
    square = square * square % mod;
  }
  return Number(star % mod);
}
