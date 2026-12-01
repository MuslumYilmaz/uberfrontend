// Wrong: not is a getter that sets a flag on the matchers and returns them, so every later check on the same object runs inverted.
// Fails: reading not leaves the matchers and later checks unchanged
// Given: writes a value for a failure message. Strings get double quotes, -0 keeps its sign, arrays and
// plain objects show their contents, and a function shows its name. Use it for every value a message shows.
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

// Arrays, and objects whose prototype is Object.prototype or null, are compared by content; nothing else is.
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

// A property whose value is undefined counts as missing.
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

// What toThrow matches a string against: the message of an error, or the thrown value as text.
const messageOf = (thrown) =>
  thrown !== null && thrown !== undefined && typeof thrown.message === 'string' ? thrown.message : String(thrown);

function fail(message) {
  const error = new Error(message);
  error.name = 'AssertionError';
  throw error;
}

function matchers(actual, negated) {
  const not = negated ? 'not ' : '';
  // The plain set fails when a check does not hold; the inverted set fails when it does.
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
      // A value that cannot be called is a mistake in the test, not a failed check, so not must not turn it into a pass.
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
      const named = expected === undefined ? '' : ` ${typeof expected === 'function' ? expected.name : format(expected)}`;
      assert(holds, `Expected the function ${not}to throw${named}`);
    },
  };
}

export default function check(actual) {
  const plain = matchers(actual, false);
  const inverted = matchers(actual, true);
  let negated = false;
  return {
    get not() {
      negated = true;
      return this;
    },
    toBe: (expected) => (negated ? inverted : plain).toBe(expected),
    toEqual: (expected) => (negated ? inverted : plain).toEqual(expected),
    toThrow: (expected) => (negated ? inverted : plain).toThrow(expected),
  };
}
