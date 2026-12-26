// Right: a binary search over sorted positions, writing at two indexes, digits taken from a list, and a segment tree.
function findPair(numbers, target) {
  const order = numbers.map((_, position) => position).sort((a, b) => numbers[a] - numbers[b] || a - b);
  // The first position of a number, or -1.
  const firstPositionOf = (number) => {
    let low = 0;
    let high = order.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (numbers[order[middle]] < number) low = middle + 1;
      else high = middle;
    }
    return low < order.length && numbers[order[low]] === number ? order[low] : -1;
  };
  for (let second = 1; second < numbers.length; second += 1) {
    const first = firstPositionOf(target - numbers[second]);
    if (first !== -1 && first < second) return [first, second];
  }
  return null;
}

function negativesFirst(points) {
  const result = new Array(points.length);
  let front = 0;
  let back = points.reduce((count, value) => count + (value < 0 ? 1 : 0), 0);
  for (const value of points) {
    if (value < 0) result[front++] = value;
    else result[back++] = value;
  }
  return result;
}

function nextLarger(number) {
  const digits = [...String(number)];
  for (let place = digits.length - 2; place >= 0; place -= 1) {
    const available = digits.slice(place).sort();
    const next = available.findIndex((digit) => digit > digits[place]);
    if (next !== -1) {
      const [digit] = available.splice(next, 1);
      return Number([...digits.slice(0, place), digit, ...available].join(''));
    }
  }
  return null;
}

class FactorLog {
  // A segment tree: tree[i] is the product of tree[2 * i] and tree[2 * i + 1]. The factors are its last row.
  #room = 1;
  #count = 0;
  #tree = [1, 1];

  record(factor) {
    if (this.#count === this.#room) this.#double();
    let i = this.#room + this.#count;
    this.#count += 1;
    this.#tree[i] = factor;
    while (i > 1) {
      i = Math.floor(i / 2);
      this.#tree[i] = this.#tree[2 * i] * this.#tree[2 * i + 1];
    }
  }

  productOfLast(k) {
    let product = 1;
    let from = this.#room + this.#count - k;
    let to = this.#room + this.#count;
    while (from < to) {
      if (from % 2 === 1) {
        product *= this.#tree[from];
        from += 1;
      }
      if (to % 2 === 1) {
        to -= 1;
        product *= this.#tree[to];
      }
      from /= 2;
      to /= 2;
    }
    return product;
  }

  #double() {
    const factors = this.#tree.slice(this.#room);
    this.#room *= 2;
    this.#tree = Array(this.#room).fill(1).concat(factors, Array(factors.length).fill(1));
    for (let i = this.#room - 1; i > 0; i -= 1) {
      this.#tree[i] = this.#tree[2 * i] * this.#tree[2 * i + 1];
    }
  }
}

const numberWarmUps = { findPair, negativesFirst, nextLarger, FactorLog };
export default numberWarmUps;
