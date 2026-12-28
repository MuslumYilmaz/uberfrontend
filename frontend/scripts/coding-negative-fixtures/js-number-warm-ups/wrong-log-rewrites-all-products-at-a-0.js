// Wrong: FactorLog stores for every turn the product from there to the last turn, and it writes a 0 into all of them whenever a 0 comes. With many zeros, that is thousands of writes for every second factor.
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
  #products = [];

  record(factor) {
    if (factor === 0) {
      this.#products.fill(0);
    } else if (factor > 1) {
      for (let turn = this.#products.length - 1; turn >= 0 && this.#products[turn] !== 0; turn -= 1) {
        this.#products[turn] *= factor;
      }
    }
    this.#products.push(factor);
  }

  productOfLast(k) {
    return this.#products[this.#products.length - k];
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
