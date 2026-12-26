// Right: the first position looked up at the end, a negative number inserted behind the last one, orders tried with pruning, and a log made of closures.
function findPair(numbers, target) {
  const seen = new Set();
  for (const [second, number] of numbers.entries()) {
    if (seen.has(target - number)) {
      return [numbers.findIndex((other) => other === target - number), second];
    }
    seen.add(number);
  }
  return null;
}

function negativesFirst(points) {
  const result = [];
  let negatives = 0;
  for (const value of points) {
    if (value < 0) {
      result.splice(negatives, 0, value);
      negatives += 1;
    } else {
      result.push(value);
    }
  }
  return result;
}

function nextLarger(number) {
  const text = String(number);
  const digits = [...text].sort();
  // Tries the orders from the smallest to the largest and gives up on a start that can no longer be larger.
  const search = (start, left) => {
    if (left.length === 0) return start > text ? start : null;
    for (let i = 0; i < left.length; i += 1) {
      if (i > 0 && left[i] === left[i - 1]) continue;
      const longer = start + left[i];
      if (longer < text.slice(0, longer.length)) continue;
      const found = search(longer, [...left.slice(0, i), ...left.slice(i + 1)]);
      if (found !== null) return found;
    }
    return null;
  };
  const found = search('', digits);
  return found === null ? null : Number(found);
}

function FactorLog() {
  let sinceZero = [];
  return {
    record(factor) {
      if (factor === 0) sinceZero = [];
      else sinceZero.push(factor * (sinceZero[sinceZero.length - 1] ?? 1));
    },
    productOfLast(k) {
      if (k > sinceZero.length) return 0;
      const all = sinceZero[sinceZero.length - 1];
      return k === sinceZero.length ? all : all / sinceZero[sinceZero.length - 1 - k];
    },
  };
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
