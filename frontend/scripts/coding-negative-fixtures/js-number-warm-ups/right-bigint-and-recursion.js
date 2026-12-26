// Right: lists of positions, a stable sort, recursion over the digits, and running products of BigInt values that start again after a 0.
const findPair = (numbers, target) => {
  const positions = new Map();
  for (const [position, number] of numbers.entries()) {
    const partners = positions.get(target - number);
    if (partners) return [partners[0], position];
    if (positions.has(number)) positions.get(number).push(position);
    else positions.set(number, [position]);
  }
  return null;
};

const negativesFirst = (points) => points.slice().sort((a, b) => (a < 0 ? 0 : 1) - (b < 0 ? 0 : 1));

const nextLarger = (number) => {
  // The next larger order of the digits in the text, or null.
  const next = (text) => {
    if (text.length < 2) return null;
    const rest = next(text.slice(1));
    if (rest !== null) return text[0] + rest;
    const larger = [...text].filter((digit) => digit > text[0]).sort()[0];
    if (larger === undefined) return null;
    const others = [...text];
    others.splice(others.indexOf(larger), 1);
    return larger + others.sort().join('');
  };
  const text = next(String(number));
  return text === null ? null : Number(text);
};

class FactorLog {
  constructor() {
    this.products = [1n];
  }

  record(factor) {
    if (factor === 0) this.products = [1n];
    else this.products.push(this.products[this.products.length - 1] * BigInt(factor));
  }

  productOfLast(k) {
    const last = this.products.length - 1;
    return k > last ? 0 : Number(this.products[last] / this.products[last - k]);
  }
}

export default { findPair, negativesFirst, nextLarger, FactorLog };
