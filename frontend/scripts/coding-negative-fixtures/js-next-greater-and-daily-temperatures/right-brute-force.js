// Right: a plain scan to the right for every element; quadratic, but correct for every check, including the 5,000-value one.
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
  return values.map((value, i) => {
    for (let j = i + 1; j < values.length; j++) {
      if (values[j] > value) return values[j];
    }
    return null;
  });
}

function daysUntilWarmer(temperatures) {
  assertNumbers(temperatures, 'daysUntilWarmer');
  return temperatures.map((value, i) => {
    for (let j = i + 1; j < temperatures.length; j++) {
      if (temperatures[j] > value) return j - i;
    }
    return 0;
  });
}

export default { nextGreater, daysUntilWarmer };
