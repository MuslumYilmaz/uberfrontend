// Wrong: calculates the whole power first, which has trillions of digits for a real time.
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  return Number(BigInt(seed) ** BigInt(time) % BigInt(count));
}
