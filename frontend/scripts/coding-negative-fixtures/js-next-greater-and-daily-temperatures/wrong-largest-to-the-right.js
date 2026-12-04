// Wrong: answers with the largest value anywhere to the right instead of the first greater one.
// Fails: finds the next greater value to the right of each index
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
  const result = new Array(values.length).fill(null);
  let largest = null;
  for (let i = values.length - 1; i >= 0; i--) {
    result[i] = largest !== null && largest > values[i] ? largest : null;
    if (largest === null || values[i] > largest) {
      largest = values[i];
    }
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
