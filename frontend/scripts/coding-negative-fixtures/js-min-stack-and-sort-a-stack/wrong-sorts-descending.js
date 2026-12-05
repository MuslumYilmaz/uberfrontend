// Wrong: keeps the largest value at the bottom, so the result reads descending from bottom to top.
// Fails: sorts a stack so the smallest value is at the bottom
// Fails: keeps repeated, negative and decimal values when sorting
// Fails: returns a new array and leaves the input unchanged
// Fails: sortStack sorts a stack of three thousand values
// Fails: sortStack agrees with an array sort on generated stacks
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
      return undefined;
    }
    const value = this.#values.pop();
    if (value === this.#minimums[this.#minimums.length - 1]) {
      this.#minimums.pop();
    }
    return value;
  }

  peek() {
    return this.#values.length === 0 ? undefined : this.#values[this.#values.length - 1];
  }

  min() {
    return this.#minimums.length === 0 ? undefined : this.#minimums[this.#minimums.length - 1];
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
    while (sorted.length > 0 && sorted[sorted.length - 1] < value) {
      input.push(sorted.pop());
    }
    sorted.push(value);
  }
  return sorted;
}

const stacks = { MinStack, sortStack };
export default stacks;
