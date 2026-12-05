// Wrong: pop, peek and min throw on an empty stack instead of returning undefined.
// Fails: keeps the minimum right after popping one copy of a repeated smallest value
// Fails: returns undefined from an empty stack
// Fails: handles decimals, negatives, signed zero and infinities as numbers
// Fails: MinStack agrees with an array model on generated operation sequences
// Fails: MinStack.push throws a TypeError for anything that is not a number and leaves the stack unchanged
function assertNumber(value, name) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new TypeError(`${name} expects a number`);
  }
}

function assertNumbers(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (const value of values) {
    assertNumber(value, name);
  }
}

class MinStack {
  #values = [];
  #minimums = [];

  push(value) {
    assertNumber(value, 'MinStack.push');
    this.#values.push(value);
    if (this.#minimums.length === 0 || value <= this.#minimums[this.#minimums.length - 1]) {
      this.#minimums.push(value);
    }
  }

  pop() {
    if (this.#values.length === 0) {
      throw new RangeError('empty stack');
    }
    const value = this.#values.pop();
    if (value === this.#minimums[this.#minimums.length - 1]) {
      this.#minimums.pop();
    }
    return value;
  }

  peek() {
    if (this.#values.length === 0) {
      throw new RangeError('empty stack');
    }
    return this.#values[this.#values.length - 1];
  }

  min() {
    if (this.#minimums.length === 0) {
      throw new RangeError('empty stack');
    }
    return this.#minimums[this.#minimums.length - 1];
  }

  size() {
    return this.#values.length;
  }
}

function sortStack(stack) {
  assertNumbers(stack, 'sortStack');
  const input = [...stack];
  const sorted = [];
  while (input.length > 0) {
    const value = input.pop();
    while (sorted.length > 0 && sorted[sorted.length - 1] > value) {
      input.push(sorted.pop());
    }
    sorted.push(value);
  }
  return sorted;
}

const stacks = { MinStack, sortStack };
export default stacks;
