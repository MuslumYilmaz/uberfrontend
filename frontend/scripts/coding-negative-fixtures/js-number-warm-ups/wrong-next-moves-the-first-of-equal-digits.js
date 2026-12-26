// Wrong: nextLarger looks for the smallest larger digit from the left. When this digit occurs twice, it moves the left one, and the rest is not in order after it is turned around.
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
  let place = digits.length - 2;
  while (place >= 0 && digits[place] >= digits[place + 1]) place -= 1;
  if (place < 0) return null;
  let larger = place + 1;
  for (let i = place + 2; i < digits.length; i += 1) {
    if (digits[i] > digits[place] && digits[i] < digits[larger]) larger = i;
  }
  [digits[place], digits[larger]] = [digits[larger], digits[place]];
  const rest = digits.splice(place + 1).reverse();
  return Number([...digits, ...rest].join(''));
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
