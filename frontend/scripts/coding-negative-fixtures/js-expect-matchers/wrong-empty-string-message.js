// Wrong: names the expected value only when it is truthy, so toThrow('') leaves the empty string out of its message. From the round-1 review.
// Fails: toThrow messages name what was expected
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

function matchers(actual, negated) {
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
      if (typeof actual !== 'function') throw new TypeError(`toThrow needs a function to call, not ${format(actual)}`);
      let threw = false;
      let thrown;
      try {
        actual();
      } catch (error) {
        threw = true;
        thrown = error;
      }
      let holds = threw;
      if (threw && typeof expected === 'function') holds = thrown instanceof expected;
      if (threw && typeof expected === 'string') holds = messageOf(thrown).includes(expected);
      const named = expected ? ` ${typeof expected === 'function' ? expected.name : format(expected)}` : '';
      assert(holds, `Expected the function ${not}to throw${named}`);
    },
  };
}

export default function check(actual) {
  return { ...matchers(actual, false), not: matchers(actual, true) };
}
