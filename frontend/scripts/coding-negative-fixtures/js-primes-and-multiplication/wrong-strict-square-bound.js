// Wrong: a two-pass sieve whose outer loop runs while p * p < n, so the square of the last prime is never marked and 49 counts as a prime.
// Fails: lists the primes up to n in ascending order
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
  const composite = new Uint8Array(n + 1);
  for (let p = 2; p * p < n; p++) {
    if (composite[p] === 0) {
      for (let multiple = p * p; multiple <= n; multiple += p) {
        composite[multiple] = 1;
      }
    }
  }
  const primes = [];
  for (let candidate = 2; candidate <= n; candidate++) {
    if (composite[candidate] === 0) {
      primes.push(candidate);
    }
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
