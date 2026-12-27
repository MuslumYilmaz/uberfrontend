// Wrong: goes back over the zeros too, so one answer about all factors costs a step for each of them.
// Fails: FactorLog takes less than a second when three of four factors are a 0
function findPair(numbers, target) {
  const firstAt = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const first = firstAt.get(target - numbers[i]);
    if (first !== undefined) return [first, i];
    if (!firstAt.has(numbers[i])) firstAt.set(numbers[i], i);
  }
  return null;
}

function negativesFirst(points) {
  return [...points.filter((v) => v < 0), ...points.filter((v) => !(v < 0))];
}

function nextLarger(number) {
  const d = [...String(number)];
  let i = d.length - 2;
  while (i >= 0 && d[i] >= d[i + 1]) i--;
  if (i < 0) return null;
  let j = d.length - 1;
  while (d[j] <= d[i]) j--;
  [d[i], d[j]] = [d[j], d[i]];
  return Number([...d.slice(0, i + 1), ...d.slice(i + 1).reverse()].join(''));
}

class FactorLog {
  count = 0;
  turns = [];
  factors = [];

  record(factor) {
    this.count++;
    if (factor !== 1) {
      this.turns.push(this.count);
      this.factors.push(factor);
    }
  }

  productOfLast(k) {
    const before = this.count - k;
    let product = 1;
    for (let i = this.turns.length - 1; i >= 0 && this.turns[i] > before; i--) {
      product *= this.factors[i];
    }
    return product;
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
