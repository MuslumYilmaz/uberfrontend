// Wrong: the power as a Number loses digits and becomes Infinity, and Infinity % count is NaN.
// Fails: gives the right star when the seed is larger than the count
// Fails: gives the exact star for large catalogues
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
// Fails: gives the right star within the limit for times above 2 billion
export default function starNumber(seed, time, count) {
  return seed ** time % count;
}
