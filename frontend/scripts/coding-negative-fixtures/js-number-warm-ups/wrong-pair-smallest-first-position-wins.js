// Wrong: findPair looks for a partner of the first number, then of the second, and so on. The smallest first position wins.
// Fails: takes the pair with the smallest second position when several fit
function findPair(numbers, target) {
  const lists = new Map();
  numbers.forEach((number, i) => {
    if (!lists.has(number)) {
      lists.set(number, []);
    }
    lists.get(number).push(i);
  });
  for (let first = 0; first < numbers.length; first += 1) {
    const later = (lists.get(target - numbers[first]) ?? []).find((i) => i > first);
    if (later !== undefined) {
      return [first, later];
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
