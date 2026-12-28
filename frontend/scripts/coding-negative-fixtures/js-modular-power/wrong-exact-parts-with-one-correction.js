// Wrong: the product is split into exact parts, but the remainder is corrected only when it is below 0
// Fails: gives the exact star for a count up to Number.MAX_SAFE_INTEGER
function split(x) {
  const c = 134217729 * x;
  const high = c - (c - x);
  return [high, x - high];
}

function twoProduct(x, y) {
  const p = x * y;
  const [xh, xl] = split(x);
  const [yh, yl] = split(y);
  return [p, xh * yh - p + xh * yl + xl * yh + xl * yl];
}

function multiply(a, b, m) {
  const [p, e] = twoProduct(a, b);
  const remainder = (q) => {
    const [s, f] = twoProduct(q, m);
    return p - s + (e - f);
  };
  const q = Math.floor(p / m);
  const r = remainder(q);
  return r < 0 ? remainder(q - 1) : r;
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
