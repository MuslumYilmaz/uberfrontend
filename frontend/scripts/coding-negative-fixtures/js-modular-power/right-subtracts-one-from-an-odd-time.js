// Right: makes an odd time even with one more product, then halves it.
export default function starNumber(seed, time, count) {
  const m = BigInt(count);
  const modPow = (base, exp) => {
    if (exp === 0) return 1n;
    if (exp % 2 === 0) return modPow((base * base) % m, exp / 2);
    return (base * modPow(base, exp - 1)) % m;
  };
  return Number(modPow(BigInt(seed), time) % m);
}
