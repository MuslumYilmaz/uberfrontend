// Right: the second approach of the page: a Set, a stable sort, digits counted from the right, and only the factors above 1.
function findPair(numbers, target) {
  const seen = new Set();
  const second = numbers.findIndex((number) => {
    if (seen.has(target - number)) {
      return true;
    }
    seen.add(number);
    return false;
  });
  return second === -1 ? null : [numbers.indexOf(target - numbers[second]), second];
}

function negativesFirst(points) {
  // Number(true) is 1 and Number(false) is 0. Numbers of the same kind keep their order.
  return [...points].sort((a, b) => Number(b < 0) - Number(a < 0));
}

function nextLarger(number) {
  const removed = Array(10).fill(0); // removed[d]: how many digits d were taken off the right end
  let front = number;
  let neighbour = 0;
  while (front > 0) {
    const digit = front % 10;
    front = Math.floor(front / 10);
    removed[digit] += 1;
    if (digit < neighbour) {
      const larger = removed.findIndex((count, value) => count > 0 && value > digit);
      removed[larger] -= 1;
      const rest = removed.flatMap((count, value) => Array(count).fill(value));
      return Number([front, larger, ...rest].join(''));
    }
    neighbour = digit;
  }
  return null;
}

class FactorLog {
  #turns = 0;
  #lastZero = 0; // the turn of the last 0, or 0 when there was none
  #larger = []; // the factors above 1 since the last 0, each with its turn

  record(factor) {
    this.#turns += 1;
    if (factor === 0) {
      this.#lastZero = this.#turns;
      this.#larger = [];
    } else if (factor > 1) {
      this.#larger.push({ turn: this.#turns, factor });
    }
  }

  productOfLast(k) {
    const before = this.#turns - k; // only later turns count
    if (this.#lastZero > before) {
      return 0;
    }
    return this.#larger
      .filter(({ turn }) => turn > before)
      .reduce((product, { factor }) => product * factor, 1);
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
