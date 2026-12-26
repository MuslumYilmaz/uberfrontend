// Wrong: nextLarger cuts off the last digit with | 0, which is wrong for numbers that need more than 32 bits.
// Fails: finds a larger number with the same digits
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
  const digits = [];
  for (let rest = number; rest > 0; rest = (rest / 10) | 0) digits.unshift(rest % 10);
  let place = digits.length - 2;
  while (place >= 0 && digits[place] >= digits[place + 1]) place -= 1;
  if (place < 0) return null;
  let larger = digits.length - 1;
  while (digits[larger] <= digits[place]) larger -= 1;
  [digits[place], digits[larger]] = [digits[larger], digits[place]];
  return Number([...digits.slice(0, place + 1), ...digits.slice(place + 1).reverse()].join(''));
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
