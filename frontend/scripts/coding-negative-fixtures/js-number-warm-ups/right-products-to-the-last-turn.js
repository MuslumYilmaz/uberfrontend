// Right: an object without a prototype, Map.groupBy, counted digits, and for every turn the product from there to the last turn.
const findPair = (numbers, target) => {
  const firstPosition = Object.create(null);
  let pair = null;
  numbers.some((number, position) => {
    const first = firstPosition[target - number];
    if (first !== undefined) pair = [first, position];
    firstPosition[number] ??= position;
    return pair !== null;
  });
  return pair;
};

const negativesFirst = (points) => {
  const groups = Map.groupBy(points, (value) => value < 0);
  return [...(groups.get(true) ?? []), ...(groups.get(false) ?? [])];
};

const nextLarger = (number) => {
  const digits = Array.from(String(number), Number);
  const counts = new Array(10).fill(0);
  for (let place = digits.length - 1; place >= 0; place -= 1) {
    counts[digits[place]] += 1;
    const larger = counts.findIndex((count, digit) => digit > digits[place] && count > 0);
    if (larger !== -1) {
      counts[larger] -= 1;
      const rest = counts.map((count, digit) => String(digit).repeat(count));
      return Number([...digits.slice(0, place), larger, ...rest].join(''));
    }
  }
  return null;
};

class FactorLog {
  #products = [];

  record(factor) {
    // A 1 changes nothing, and what is 0 already stays 0. So only the turns since the last 0 have to change.
    if (factor !== 1) {
      for (let turn = this.#products.length - 1; turn >= 0 && this.#products[turn] !== 0; turn -= 1) {
        this.#products[turn] *= factor;
      }
    }
    this.#products.push(factor);
  }

  productOfLast(k) {
    return this.#products.at(-k);
  }
}

export default { findPair, negativesFirst, nextLarger, FactorLog };
