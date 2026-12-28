// Wrong: productOfLast still returns 0 when the last 0 came directly before the last k factors.
// Fails: multiplies the last k factors
// Fails: returns 0 as long as a 0 is among the last k factors
// Fails: ignores a 0 that is older than the last k factors
// Fails: works with several zeros
// Fails: answers at any time and as often as it is asked
// Fails: keeps the factors of two logs apart
// Fails: returns exact products up to Number.MAX_SAFE_INTEGER
// Fails: agrees with a loop over the last k factors in a long game
// Fails: FactorLog takes less than a second for 150,000 factors and 150,000 answers
// Fails: FactorLog takes less than a second when three of four factors are a 0
function findPair(numbers, target) {
  const firstPosition = new Map(); // number -> the position where it stood first
  for (let second = 0; second < numbers.length; second += 1) {
    const number = numbers[second];
    const first = firstPosition.get(target - number);
    if (first !== undefined) {
      return [first, second];
    }
    if (!firstPosition.has(number)) {
      firstPosition.set(number, second);
    }
  }
  return null;
}

function negativesFirst(points) {
  const negatives = points.filter((value) => value < 0);
  const others = points.filter((value) => value >= 0);
  return [...negatives, ...others];
}

function nextLarger(number) {
  const digits = [...String(number)];

  // From the right, find the first digit that is smaller than its right neighbour.
  let place = digits.length - 2;
  while (place >= 0 && digits[place] >= digits[place + 1]) {
    place -= 1;
  }
  if (place < 0) {
    return null;
  }

  // From the right again, find the first digit that is larger, and swap the two.
  let larger = digits.length - 1;
  while (digits[larger] <= digits[place]) {
    larger -= 1;
  }
  [digits[place], digits[larger]] = [digits[larger], digits[place]];

  // The digits behind the place never rise from left to right. Turn them around.
  const rest = digits.splice(place + 1).reverse();
  return Number([...digits, ...rest].join(''));
}

class FactorLog {
  #products = [1];

  record(factor) {
    if (factor === 0) {
      this.#products = [1];
    } else {
      this.#products.push(this.#products.at(-1) * factor);
    }
  }

  productOfLast(k) {
    if (k >= this.#products.length - 1) {
      return 0;
    }
    return this.#products.at(-1) / this.#products.at(-1 - k);
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
