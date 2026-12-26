// Wrong: for large times, uses the remainder of time divided by the number of coprimes of count. That is only right when seed and
// count share no factor (Euler's theorem).
// Fails: gives the right star within the limit for times above 2 billion
const coprimesBelow = (count) => {
  let result = count;
  let rest = count;
  for (let factor = 2; factor * factor <= rest; factor++) {
    if (rest % factor !== 0) continue;
    while (rest % factor === 0) rest /= factor;
    result -= result / factor;
  }
  return rest > 1 ? result - result / rest : result;
};

export default function starAtTime(seed, time, count) {
  const size = BigInt(count);
  let exponent = time > 2 ** 31 && count < 2 ** 31 ? time % coprimesBelow(count) : time;
  let result = 1n % size;
  let square = BigInt(seed) % size;
  while (exponent > 0) {
    if (exponent % 2 === 1) result = (result * square) % size;
    square = (square * square) % size;
    exponent = Math.floor(exponent / 2);
  }
  return Number(result);
}
