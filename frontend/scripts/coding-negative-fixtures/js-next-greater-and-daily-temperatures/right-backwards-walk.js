// Right: the backwards walk with a stack of candidates.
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
  const candidates = [];
  for (let i = values.length - 1; i >= 0; i--) {
    while (candidates.length > 0 && candidates[candidates.length - 1] <= values[i]) {
      candidates.pop();
    }
    result[i] = candidates.length > 0 ? candidates[candidates.length - 1] : null;
    candidates.push(values[i]);
  }
  return result;
}

function daysUntilWarmer(temperatures) {
  assertNumbers(temperatures, 'daysUntilWarmer');
  const result = new Array(temperatures.length).fill(0);
  const candidates = [];
  for (let i = temperatures.length - 1; i >= 0; i--) {
    while (candidates.length > 0 && temperatures[candidates[candidates.length - 1]] <= temperatures[i]) {
      candidates.pop();
    }
    result[i] = candidates.length > 0 ? candidates[candidates.length - 1] - i : 0;
    candidates.push(i);
  }
  return result;
}

const lookahead = { nextGreater, daysUntilWarmer };
export default lookahead;
