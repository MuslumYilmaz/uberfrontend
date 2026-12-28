// Wrong: FactorLog keeps the factors in a list of 32-bit numbers, so a factor from 4,294,967,296 up is cut off.
// Fails: returns exact products up to Number.MAX_SAFE_INTEGER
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
  return [...points.filter((value) => value < 0), ...points.filter((value) => value >= 0)];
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
      const [kept] = Uint32Array.of(factor);
      this.#products.push(this.#products[this.#products.length - 1] * kept);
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
