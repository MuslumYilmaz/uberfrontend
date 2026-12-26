// Wrong: one round for each step of the power, with Number products.
// Fails: gives the right star when the seed is larger than the count
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
// Fails: answers within 50 milliseconds, also for very large times
export default function starNumber(seed, time, count) {
  let result = 1 % count;
  for (let step = 0; step < time; step++) result = (result * seed) % count;
  return result;
}
