// Right: Numbers only: the direct product where it is exact, and doubling where it is not.
const addMod = (a, b, m) => (a >= m - b ? a - (m - b) : a + b);

function mulMod(a, b, m) {
  const product = a * b;
  if (product <= Number.MAX_SAFE_INTEGER) return product % m;
  let sum = 0;
  for (const bit of b.toString(2)) {
    sum = addMod(sum, sum, m);
    if (bit === '1') sum = addMod(sum, a, m);
  }
  return sum;
}

export default function starNumber(seed, time, count) {
  let result = 1 % count;
  let factor = seed % count;
  for (let left = time; left > 0; left = Math.floor(left / 2)) {
    if (left % 2 === 1) result = mulMod(result, factor, count);
    factor = mulMod(factor, factor, count);
  }
  return result;
}
