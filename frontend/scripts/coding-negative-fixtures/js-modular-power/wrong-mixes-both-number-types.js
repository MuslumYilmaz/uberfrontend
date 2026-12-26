// Wrong: multiplies a Number with a BigInt, which throws a TypeError.
// Fails: gives the remainder of small powers
// Fails: gives 0 for a catalogue with one star
// Fails: gives the right star when the seed is larger than the count
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
// Fails: returns a value of type number every time
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = seed % count;
  let result = 1n % size;
  while (time > 0) {
    if (time % 2 === 1) result = (result * factor) % size;
    factor = (factor * factor) % size;
    time = Math.floor(time / 2);
  }
  return Number(result);
}
