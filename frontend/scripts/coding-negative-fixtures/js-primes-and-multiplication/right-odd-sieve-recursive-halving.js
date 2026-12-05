// Right: a sieve over odd numbers only, and a recursive multiply that halves b and doubles the half product.
const LIMIT = Number.MAX_SAFE_INTEGER;

function assertLimit(n) {
  if (!Number.isInteger(n) || n < 0 || n > 2000000) {
    throw new TypeError('primesUpTo expects an integer from 0 to 2,000,000');
  }
}

function assertFactor(value) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError('multiply expects two safe integers');
  }
}

function tooLarge() {
  return new RangeError('multiply: the product is not a safe integer');
}

function primesUpTo(n) {
  assertLimit(n);
  if (n < 2) {
    return [];
  }
  const primes = [2];
  const size = Math.floor((n - 1) / 2);
  const composite = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    if (composite[i] === 1) {
      continue;
    }
    const prime = 2 * i + 3;
    primes.push(prime);
    for (let j = Math.floor((prime * prime - 3) / 2); j < size; j += prime) {
      composite[j] = 1;
    }
  }
  return primes;
}

function magnitude(x, y) {
  if (y === 0) {
    return 0;
  }
  const half = magnitude(x, Math.floor(y / 2));
  if (half > LIMIT - half) {
    throw tooLarge();
  }
  const doubled = half + half;
  if (y % 2 === 0) {
    return doubled;
  }
  if (doubled > LIMIT - x) {
    throw tooLarge();
  }
  return doubled + x;
}

function multiply(a, b) {
  assertFactor(a);
  assertFactor(b);
  const result = magnitude(Math.abs(a), Math.abs(b));
  return (a < 0) !== (b < 0) ? -result : result;
}

export default { primesUpTo, multiply };
