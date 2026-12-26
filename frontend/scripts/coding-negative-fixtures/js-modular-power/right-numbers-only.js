// Right: Numbers only, with products that are put together from sums (approach 2).
function add(a, b, count) {
  return a < count - b ? a + b : a - (count - b);
}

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
  let factor = seed % count;
  let left = time;
  let result = 1 % count;

  while (left > 0) {
    if (left % 2 === 1) result = multiply(result, factor, count);
    factor = multiply(factor, factor, count);
    left = Math.floor(left / 2);
  }

  return result;
}
