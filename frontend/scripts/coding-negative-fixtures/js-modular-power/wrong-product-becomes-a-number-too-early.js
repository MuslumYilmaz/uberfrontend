// Wrong: turns the exact product into a Number before it takes the remainder.
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  let result = 1 % count;
  let factor = seed % count;
  while (time > 0) {
    if (time % 2 === 1) result = Number(BigInt(result) * BigInt(factor)) % count;
    factor = Number(BigInt(factor) * BigInt(factor)) % count;
    time = Math.floor(time / 2);
  }
  return result;
}
