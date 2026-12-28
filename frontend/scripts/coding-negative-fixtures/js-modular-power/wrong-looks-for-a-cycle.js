// Wrong: walks until a remainder comes back, which takes too long for a large count.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const factor = BigInt(seed) % size;
  const steps = new Map();
  const remainders = [];
  let value = 1n % size;
  for (let step = 0; step <= time; step++) {
    if (steps.has(value)) {
      const start = steps.get(value);
      return Number(remainders[start + ((time - start) % (step - start))]);
    }
    steps.set(value, step);
    remainders.push(value);
    value = (value * factor) % size;
  }
  return Number(remainders[time]);
}
