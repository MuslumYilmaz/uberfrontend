// Wrong: findPair sorts first and returns positions of the sorted list.
// Fails: finds the positions of two numbers that add up to the target
// Fails: finds a pair that starts at position 0
// Fails: works with negative numbers, with 0 and with a target of 0
// Fails: needs two different positions
// Fails: takes the pair with the smallest second position when several fit
// Fails: takes the smallest first position when that leaves several pairs
// Fails: findPair answers within half a second for 200,000 different numbers
// Fails: findPair answers within half a second when two numbers fill the list
function findPair(numbers, target) {
  const sorted = [...numbers].sort((a, b) => a - b);
  let low = 0;
  let high = sorted.length - 1;
  while (low < high) {
    const sum = sorted[low] + sorted[high];
    if (sum === target) {
      return [low, high];
    }
    if (sum < target) {
      low += 1;
    } else {
      high -= 1;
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
