// Wrong: never pops the minimum stack, so min() keeps reporting a value that has left the stack.
// Fails: returns the smallest value at every moment
// Fails: keeps the minimum right after popping one copy of a repeated smallest value
// Fails: returns undefined from an empty stack
// Fails: handles decimals, negatives, signed zero and infinities as numbers
// Fails: MinStack answers min after every one of fifty thousand pushes and pops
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
      return undefined;
    }
    return this.#values.pop();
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
    while (sorted.length > 0 && sorted[sorted.length - 1] > value) {
      input.push(sorted.pop());
    }
    sorted.push(value);
  }
  return sorted;
}

const stacks = { MinStack, sortStack };
export default stacks;
