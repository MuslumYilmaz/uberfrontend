// Right: calls itself for both halves of the time, but remembers each time it has seen.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const known = new Map([[0, 1n % size], [1, BigInt(seed) % size]]);

  const power = (steps) => {
    if (!known.has(steps)) {
      const half = Math.floor(steps / 2);
      known.set(steps, (power(half) * power(steps - half)) % size);
    }
    return known.get(steps);
  };

  return Number(power(time));
}
