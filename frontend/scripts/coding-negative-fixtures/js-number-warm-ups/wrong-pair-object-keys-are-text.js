// Wrong: findPair compares the keys of a plain object with a number. The keys are strings, so nothing is ever equal.
// Fails: finds the positions of two numbers that add up to the target
// Fails: finds a pair that starts at position 0
// Fails: works with negative numbers, with 0 and with a target of 0
// Fails: needs two different positions
// Fails: takes the pair with the smallest second position when several fit
// Fails: takes the smallest first position when that leaves several pairs
// Fails: findPair answers within half a second for 200,000 different numbers
// Fails: findPair answers within half a second when two numbers fill the list
function findPair(numbers, target) {
  const seen = {};
  for (let i = 0; i < numbers.length; i += 1) {
    const partner = Object.keys(seen).find((key) => key === target - numbers[i]);
    if (partner !== undefined) {
      return [seen[partner], i];
    }
    if (!(numbers[i] in seen)) {
      seen[numbers[i]] = i;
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
