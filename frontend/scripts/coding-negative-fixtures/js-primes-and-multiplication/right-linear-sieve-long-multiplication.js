// Right: a linear sieve and long multiplication by decimal digits.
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
  const smallestFactor = new Int32Array(n + 1);
  const primes = [];
  for (let value = 2; value <= n; value++) {
    if (smallestFactor[value] === 0) {
      smallestFactor[value] = value;
      primes.push(value);
    }
    for (const prime of primes) {
      const multiple = prime * value;
      if (prime > smallestFactor[value] || multiple > n) {
        break;
      }
      smallestFactor[multiple] = prime;
    }
  }
  return primes;
}

function addChecked(x, y) {
  if (x > LIMIT - y) {
    throw tooLarge();
  }
  return x + y;
}

function multiply(a, b) {
  assertFactor(a);
  assertFactor(b);
  const negative = (a < 0) !== (b < 0);
  const addend = Math.abs(a);
  let product = 0;
  for (const digit of String(Math.abs(b))) {
    const twice = addChecked(product, product);
    const fourTimes = addChecked(twice, twice);
    const eightTimes = addChecked(fourTimes, fourTimes);
    product = addChecked(eightTimes, twice);
    for (let added = 0; added < Number(digit); added++) {
      product = addChecked(product, addend);
    }
  }
  return negative ? -product : product;
}

const arithmetic = { primesUpTo, multiply };
export default arithmetic;
