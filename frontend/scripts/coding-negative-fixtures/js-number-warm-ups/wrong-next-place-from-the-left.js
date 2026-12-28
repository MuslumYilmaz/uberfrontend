// Wrong: nextLarger changes the first digit from the left that is smaller than its right neighbour, and not the first one from the right.
// Fails: finds a larger number with the same digits
// Fails: finds the smallest of all larger numbers
// Fails: works with digits that occur more than once
// Fails: gives the right answer for every number below 1000
// Fails: nextLarger answers within 250 ms, also for 15 digits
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
  const place = digits.findIndex((digit, i) => digit < digits[i + 1]);
  if (place === -1) {
    return null;
  }
  const rest = digits.slice(place + 1).sort();
  const larger = rest.findIndex((digit) => digit > digits[place]);
  const front = [...digits.slice(0, place), rest[larger]];
  rest[larger] = digits[place];
  return Number([...front, ...rest.sort()].join(''));
}

class FactorLog {
  // products[i] is the product of the first i factors after the last 0.
  #products = [1];

  record(factor) {
    if (factor === 0) {
      this.#products = [1];
    } else {
      this.#products.push(this.#products[this.#products.length - 1] * factor);
    }
  }

  productOfLast(k) {
    const last = this.#products.length - 1;
    if (k > last) {
      return 0; // The last 0 is among these k factors.
    }
    return this.#products[last] / this.#products[last - k];
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
