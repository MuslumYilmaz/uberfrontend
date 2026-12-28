// Wrong: splits the power into blocks, but the number of rounds still grows with the root of the time.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const block = Math.max(1, Math.floor(Math.sqrt(time)));
  const repeat = (factor, times) => {
    let result = 1n % size;
    for (let step = 0; step < times; step++) result = (result * factor) % size;
    return result;
  };
  const jump = repeat(BigInt(seed) % size, block);
  const star = repeat(jump, Math.floor(time / block)) * repeat(BigInt(seed) % size, time % block);
  return Number(star % size);
}
