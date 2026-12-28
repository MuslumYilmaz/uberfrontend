// Right: a Map without truthiness checks, reduce, the rest sorted again, and running products per stretch between zeros with their positions.
function findPair(numbers, target) {
  const wanted = new Map(); // the partner that a number still needs -> position of the first number that needs it
  for (let i = 0; i < numbers.length; i += 1) {
    if (wanted.has(numbers[i])) return [wanted.get(numbers[i]), i];
    const needs = target - numbers[i];
    if (!wanted.has(needs)) wanted.set(needs, i);
  }
  return null;
}

function negativesFirst(points) {
  const [negatives, others] = points.reduce(
    (groups, value) => {
      groups[value < 0 ? 0 : 1].push(value);
      return groups;
    },
    [[], []],
  );
  return negatives.concat(others);
}

function nextLarger(number) {
  const digits = Array.from(String(number), Number);
  let place = -1;
  for (let i = 0; i < digits.length - 1; i += 1) {
    if (digits[i] < digits[i + 1]) place = i;
  }
  if (place === -1) return null;
  const rest = digits.slice(place + 1);
  const larger = Math.min(...rest.filter((digit) => digit > digits[place]));
  rest[rest.indexOf(larger)] = digits[place];
  rest.sort((a, b) => a - b);
  return [...digits.slice(0, place), larger, ...rest].reduce((value, digit) => value * 10 + digit, 0);
}

class FactorLog {
  #products = []; // running products that start again at every 0
  #zeros = []; // how many zeros were recorded up to each factor

  record(factor) {
    const last = this.#products.length - 1;
    const before = this.#products[last] || 1;
    this.#products.push(factor === 0 ? 0 : before * factor);
    this.#zeros.push((this.#zeros[last] ?? 0) + (factor === 0 ? 1 : 0));
  }

  productOfLast(k) {
    const last = this.#products.length - 1;
    const before = last - k;
    if (this.#zeros[last] > (this.#zeros[before] ?? 0)) return 0;
    return this.#products[last] / (this.#products[before] || 1);
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
