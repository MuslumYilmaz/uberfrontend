// Wrong: rejects a list of known bad element types instead of requiring numbers, so booleans, bigints and functions are processed.
// Fails: throws a TypeError for input that is not an array of numbers
function assertNumbers(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (const value of values) {
    if (value === undefined || value === null || typeof value === 'string' || typeof value === 'object' || Number.isNaN(value)) {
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
