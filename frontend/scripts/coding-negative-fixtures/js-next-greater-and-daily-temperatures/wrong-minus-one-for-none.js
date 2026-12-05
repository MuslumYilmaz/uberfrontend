// Wrong: returns -1 when nothing greater follows, which the contract reserves for null and which collides with negative values.
// Fails: finds the next greater value to the right of each index
// Fails: returns null when nothing greater follows
// Fails: ignores equal values, which are not greater
// Fails: handles negative numbers, decimals and infinite values
// Fails: handles five thousand values in long falling and rising runs
// Fails: agrees with a brute-force model on generated inputs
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

function nextGreater(values) {
  assertNumbers(values, 'nextGreater');
  const result = new Array(values.length).fill(-1);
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
