// Wrong: skips the input checks, so a string is pushed and a non-array is sorted instead of throwing a TypeError.
// Fails: MinStack.push throws a TypeError for anything that is not a number and leaves the stack unchanged
// Fails: sortStack throws a TypeError for input that is not an array of numbers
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
  const input = Array.from(stack ?? []);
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
