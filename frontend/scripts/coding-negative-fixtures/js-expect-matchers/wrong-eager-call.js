// Wrong: check() calls the function as soon as it is created and keeps the outcome, so toBe and toEqual call it too, and a second toThrow does not call it again. From the round-1 review.
// Fails: only toThrow calls the function, once each time it runs
function format(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (Object.is(value, -0)) return '-0';
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (Array.isArray(value)) return `[${value.map((item) => format(item)).join(', ')}]`;
  if (value !== null && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto === Object.prototype || proto === null) {
      const fields = Object.keys(value).map((key) => `${key}: ${format(value[key])}`);
      return fields.length > 0 ? `{ ${fields.join(', ')} }` : '{}';
    }
  }
  return String(value);
}

const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

const definedKeys = (object) => Object.keys(object).filter((key) => object[key] !== undefined);

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let index = 0; index < a.length; index += 1) {
      if (!deepEqual(a[index], b[index])) return false;
    }
    return true;
  }
  if (!isPlainObject(a) || !isPlainObject(b)) return false;
  const keys = definedKeys(a);
  if (keys.length !== definedKeys(b).length) return false;
  return keys.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}

const messageOf = (thrown) =>
  thrown !== null && thrown !== undefined && typeof thrown.message === 'string' ? thrown.message : String(thrown);

function fail(message) {
  const error = new Error(message);
  error.name = 'AssertionError';
  throw error;
}

function attempt(fn) {
  try {
    fn();
    return { threw: false, thrown: undefined };
  } catch (error) {
    return { threw: true, thrown: error };
  }
}

function matchers(actual, outcome, negated) {
  const not = negated ? 'not ' : '';
  const assert = (holds, message) => {
    if (holds === negated) fail(message);
  };
  return {
    toBe(expected) {
      assert(Object.is(actual, expected), `Expected ${format(actual)} ${not}to be ${format(expected)}`);
    },
    toEqual(expected) {
      assert(deepEqual(actual, expected), `Expected ${format(actual)} ${not}to equal ${format(expected)}`);
    },
    toThrow(expected) {
      if (outcome === null) throw new TypeError(`toThrow needs a function to call, not ${format(actual)}`);
      const { threw, thrown } = outcome;
      let holds = threw;
      if (threw && typeof expected === 'function') holds = thrown instanceof expected;
      if (threw && typeof expected === 'string') holds = messageOf(thrown).includes(expected);
      const named = expected === undefined ? '' : ` ${typeof expected === 'function' ? expected.name : format(expected)}`;
      assert(holds, `Expected the function ${not}to throw${named}`);
    },
  };
}

export default function check(actual) {
  const outcome = typeof actual === 'function' ? attempt(actual) : null;
  return { ...matchers(actual, outcome, false), not: matchers(actual, outcome, true) };
}
