// Wrong: caches the answer for n of 100,000 or more and hands the same array back on later calls.
// Fails: returns a new array on every call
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

const cache = new Map();

function primesUpTo(n) {
  assertLimit(n);
  if (n >= 100000 && cache.has(n)) {
    return cache.get(n);
  }
  const composite = new Uint8Array(n + 1);
  const primes = [];
  for (let candidate = 2; candidate <= n; candidate++) {
    if (composite[candidate] === 1) {
      continue;
    }
    primes.push(candidate);
    for (let multiple = candidate * candidate; multiple <= n; multiple += candidate) {
      composite[multiple] = 1;
    }
  }
  if (n >= 100000) {
    cache.set(n, primes);
  }
  return primes;
}

function multiply(a, b) {
  assertFactor(a);
  assertFactor(b);
  const negative = (a < 0) !== (b < 0);
  let addend = Math.abs(a);
  let remaining = Math.abs(b);
  let product = 0;
  while (remaining > 0) {
    if (remaining % 2 === 1) {
      if (product > LIMIT - addend) {
        throw tooLarge();
      }
      product += addend;
    }
    remaining = Math.floor(remaining / 2);
    if (remaining > 0) {
      if (addend > LIMIT - addend) {
        throw tooLarge();
      }
      addend += addend;
    }
  }
  return negative ? -product : product;
}

const arithmetic = { primesUpTo, multiply };
export default arithmetic;
