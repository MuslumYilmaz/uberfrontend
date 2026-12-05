// Wrong: checks for a numeric length and reads elements by index instead of requiring a real array, so typed arrays and array-like objects are processed.
// Fails: throws a TypeError for input that is not an array of numbers
function assertNumbers(values, name) {
  if (values === null || typeof values !== 'object' || typeof values.length !== 'number') {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new TypeError(`${name} expects an array of numbers`);
    }
  }
}

function nextGreater(values) {
  assertNumbers(values, 'nextGreater');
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
