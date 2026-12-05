// Wrong: divides a by 1 / b and rounds, which avoids the * operator but loses digits on large products.
// Fails: multiplies large integers exactly
// Fails: multiplies without the * operator or Math.imul in its own source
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
  assertFactor(a);
  assertFactor(b);
  if (a === 0 || b === 0) {
    return 0;
  }
  const product = Math.round(a / (1 / b));
  if (Math.abs(product) > LIMIT) {
    throw tooLarge();
  }
  return product;
}

const arithmetic = { primesUpTo, multiply };
export default arithmetic;
