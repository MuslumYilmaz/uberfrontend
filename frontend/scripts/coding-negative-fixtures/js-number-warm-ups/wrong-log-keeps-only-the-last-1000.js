// Wrong: FactorLog keeps the last 1,000 factors and multiplies those. Older factors are missing when k is larger.
// Fails: FactorLog takes less than a second for 150,000 factors and 150,000 answers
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
  #factors = [];

  record(factor) {
    this.#factors.push(factor);
    if (this.#factors.length > 1000) {
      this.#factors.shift();
    }
  }

  productOfLast(k) {
    let product = 1;
    for (const factor of this.#factors.slice(-k)) {
      product *= factor;
    }
    return product;
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
