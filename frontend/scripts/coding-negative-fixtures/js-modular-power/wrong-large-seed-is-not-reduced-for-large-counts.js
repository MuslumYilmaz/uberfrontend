// Wrong: Numbers only, with sums for large counts, but there the seed is used as it is.
// Fails: gives the right star when the seed is larger than the count
const add = (a, b, count) => (a < count - b ? a + b : a - (count - b));

function multiply(a, b, count) {
  let sum = 0;
  while (b > 0) {
    if (b % 2 === 1) sum = add(sum, a, count);
    a = add(a, a, count);
    b = Math.floor(b / 2);
  }
  return sum;
}

export default function starNumber(seed, time, count) {
  const small = count <= 94906266;
  let result = 1 % count;
  let factor = small ? seed % count : seed;
  let left = time;
  while (left > 0) {
    if (left % 2 === 1) result = small ? (result * factor) % count : multiply(result, factor, count);
    factor = small ? (factor * factor) % count : multiply(factor, factor, count);
    left = Math.floor(left / 2);
  }
  return result;
}
