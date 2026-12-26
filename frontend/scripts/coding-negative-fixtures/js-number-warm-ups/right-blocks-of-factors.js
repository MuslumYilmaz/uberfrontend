// Right: positions sorted by their number, two passes over the points, the rest of the digits sorted, and one product for every 256 factors.
function findPair(numbers, target) {
  const places = new Map(); // number -> its first two positions
  const order = numbers.map((_, position) => position).sort((a, b) => numbers[a] - numbers[b] || a - b);
  for (const position of order) {
    const list = places.get(numbers[position]);
    if (list === undefined) places.set(numbers[position], [position]);
    else if (list.length < 2) list.push(position);
  }
  let best = null;
  for (const [number, positions] of places) {
    const partner = target - number === number ? positions[1] : places.get(target - number)?.[0];
    if (partner === undefined) continue;
    const pair = [Math.min(positions[0], partner), Math.max(positions[0], partner)];
    if (best === null || pair[1] < best[1] || (pair[1] === best[1] && pair[0] < best[0])) best = pair;
  }
  return best;
}

function negativesFirst(points) {
  const result = new Array(points.length);
  let next = 0;
  for (const value of points) if (value < 0) result[next++] = value;
  for (const value of points) if (!(value < 0)) result[next++] = value;
  return result;
}

function nextLarger(number) {
  const digits = String(number).split('');
  for (let place = digits.length - 2; place >= 0; place -= 1) {
    const rest = digits.slice(place).sort();
    const larger = rest.findIndex((digit) => digit > digits[place]);
    if (larger !== -1) {
      const [digit] = rest.splice(larger, 1);
      return Number([...digits.slice(0, place), digit, ...rest].join(''));
    }
  }
  return null;
}

const SIZE = 256;

class FactorLog {
  factors = [];
  blocks = []; // the product of factors 0 to 255, of factors 256 to 511, and so on

  record(factor) {
    const position = this.factors.push(factor) - 1;
    const block = Math.floor(position / SIZE);
    this.blocks[block] = (this.blocks[block] ?? 1) * factor;
  }

  productOfLast(k) {
    let product = 1;
    let end = this.factors.length;
    const start = end - k;
    while (end > start && product !== 0) {
      if (end % SIZE === 0 && end - SIZE >= start) {
        end -= SIZE;
        product *= this.blocks[end / SIZE];
      } else {
        end -= 1;
        product *= this.factors[end];
      }
    }
    return product;
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
