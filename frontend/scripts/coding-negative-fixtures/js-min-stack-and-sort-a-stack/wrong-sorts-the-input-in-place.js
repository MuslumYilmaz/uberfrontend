// Wrong: sorts the caller's array in place and returns it, so the input changes and the result is the same object.
// Fails: returns a new array and leaves the input unchanged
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
  return stack.sort((a, b) => a - b);
}

const stacks = { MinStack, sortStack };
export default stacks;
