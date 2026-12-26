// Wrong: compares every number that has a partner with the ones before it. That is slow when all numbers have one.
// Fails: findPair answers within half a second when every number has a partner
function findPair(numbers, target) {
  const present = new Set(numbers);
  const candidates = [];
  for (let i = 0; i < numbers.length; i++) {
    const value = numbers[i];
    if (!present.has(target - value)) continue;
    const match = candidates.find((c) => c.value + value === target);
    if (match) return [match.position, i];
    if (!candidates.some((c) => c.value === value)) candidates.push({ value, position: i });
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
  products = [1];

  record(factor) {
    if (factor === 0) this.products = [1];
    else this.products.push(this.products[this.products.length - 1] * factor);
  }

  productOfLast(k) {
    const last = this.products.length - 1;
    return k > last ? 0 : this.products[last] / this.products[last - k];
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
