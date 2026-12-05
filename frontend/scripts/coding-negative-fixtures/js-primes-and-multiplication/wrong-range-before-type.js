// Wrong: checks only that the arguments are numbers, then throws a RangeError for large ones before the integer check, so 2 ** 53 and Infinity give a RangeError instead of a TypeError.
// Fails: multiply throws a TypeError for a number that is not a safe integer, before any other check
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
  return primes;
}

function multiply(a, b) {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new TypeError('multiply expects two numbers');
  }
  if (Math.abs(a) > LIMIT || Math.abs(b) > LIMIT) {
    throw tooLarge();
  }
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
