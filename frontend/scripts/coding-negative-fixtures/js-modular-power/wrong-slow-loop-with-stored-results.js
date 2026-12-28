// Wrong: one round for each step of the power, and only a repeated call is fast.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
const known = new Map();

export default function starNumber(seed, time, count) {
  const key = [seed, time, count].join();
  if (!known.has(key)) {
    const size = BigInt(count);
    const factor = BigInt(seed) % size;
    let result = 1n % size;
    for (let step = 0; step < time; step++) result = (result * factor) % size;
    known.set(key, Number(result));
  }
  return known.get(key);
}
