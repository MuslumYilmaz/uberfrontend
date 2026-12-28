// Wrong: findPair keeps the numbers that it has seen in a sorted array. The search in it is fast, but splice moves thousands of numbers for almost every new one.
// Fails: findPair answers within half a second for 200,000 different numbers
function findPair(numbers, target) {
  const seen = []; // [number, position], sorted by number
  const placeOf = (number) => {
    let low = 0;
    let high = seen.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (seen[middle][0] < number) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  for (let second = 0; second < numbers.length; second += 1) {
    const partner = seen[placeOf(target - numbers[second])];
    if (partner !== undefined && partner[0] === target - numbers[second]) {
      return [partner[1], second];
    }
    const place = placeOf(numbers[second]);
    if (seen[place] === undefined || seen[place][0] !== numbers[second]) {
      seen.splice(place, 0, [numbers[second], second]);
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
