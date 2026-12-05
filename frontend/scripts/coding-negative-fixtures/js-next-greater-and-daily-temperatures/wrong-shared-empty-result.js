// Wrong: nextGreater returns one shared module-level array for every empty input instead of a new one.
// Fails: returns a new array on every call and leaves the input unchanged
function assertNumbers(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (const value of values) {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new TypeError(`${name} expects an array of numbers`);
    }
  }
}

const NO_VALUES = [];

function nextGreater(values) {
  assertNumbers(values, 'nextGreater');
  if (values.length === 0) {
    return NO_VALUES;
  }
  const result = new Array(values.length).fill(null);
  const pending = [];
  for (let i = 0; i < values.length; i++) {
    while (pending.length > 0 && values[pending[pending.length - 1]] < values[i]) {
      result[pending.pop()] = values[i];
    }
    pending.push(i);
  }
  return result;
}

function daysUntilWarmer(temperatures) {
  assertNumbers(temperatures, 'daysUntilWarmer');
  const result = new Array(temperatures.length).fill(0);
  const pending = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (pending.length > 0 && temperatures[pending[pending.length - 1]] < temperatures[i]) {
      const earlier = pending.pop();
      result[earlier] = i - earlier;
    }
    pending.push(i);
  }
  return result;
}

const lookahead = { nextGreater, daysUntilWarmer };
export default lookahead;
