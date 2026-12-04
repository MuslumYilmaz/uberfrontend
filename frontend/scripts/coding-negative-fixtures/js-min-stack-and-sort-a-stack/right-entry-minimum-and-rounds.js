// Right: the minimum stored on every entry, and the smallest-first rounds for the sort.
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
  #entries = [];

  push(value) {
    assertNumber(value, 'MinStack.push');
    const currentMin = this.#entries.length === 0 ? value : this.#entries[this.#entries.length - 1].min;
    this.#entries.push({ value, min: value < currentMin ? value : currentMin });
  }

  pop() {
    const entry = this.#entries.pop();
    return entry === undefined ? undefined : entry.value;
  }

  peek() {
    return this.#entries.length === 0 ? undefined : this.#entries[this.#entries.length - 1].value;
  }

  min() {
    return this.#entries.length === 0 ? undefined : this.#entries[this.#entries.length - 1].min;
  }

  size() {
    return this.#entries.length;
  }
}

function sortStack(stack) {
  assertNumbers(stack, 'sortStack');
  const input = [...stack];
  const scratch = [];
  const sorted = [];
  while (input.length > 0) {
    let smallest = Infinity;
    while (input.length > 0) {
      const value = input.pop();
      if (value < smallest) {
        smallest = value;
      }
      scratch.push(value);
    }
    let placed = false;
    while (scratch.length > 0) {
      const value = scratch.pop();
      if (!placed && value === smallest) {
        placed = true;
      } else {
        input.push(value);
      }
    }
    sorted.push(smallest);
  }
  return sorted;
}

const stacks = { MinStack, sortStack };
export default stacks;
