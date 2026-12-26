// Wrong: looks for a cycle in the remainders whenever count is at most 10 million. Such a cycle can be millions of steps long.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  if (count <= 10_000_000) {
    const seen = new Map();
    const path = [];
    let star = 1 % count;
    for (let step = 0; step < time; step++) {
      if (seen.has(star)) {
        const start = seen.get(star);
        return path[start + ((time - start) % (step - start))];
      }
      seen.set(star, step);
      path.push(star);
      star = (star * (seed % count)) % count;
    }
    return star;
  }

  const size = BigInt(count);
  let result = 1n;
  let square = BigInt(seed) % size;
  for (let left = BigInt(time); left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * square) % size;
    square = (square * square) % size;
  }
  return Number(result % size);
}
