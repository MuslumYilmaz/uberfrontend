// Right: a table of checks, each returning whether it holds and the words for its message, turned into both sets of matchers with Object.fromEntries; deep equality goes through Object.entries.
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

const kindOf = (value) => {
  if (Array.isArray(value)) return 'array';
  if (value === null || typeof value !== 'object') return 'other';
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null ? 'object' : 'other';
};

const entriesWithValues = (object) => Object.entries(object).filter(([, value]) => value !== undefined);

function same(a, b) {
  if (Object.is(a, b)) return true;
  const kind = kindOf(a);
  if (kind === 'other' || kind !== kindOf(b)) return false;
  if (kind === 'array') return a.length === b.length && Array.from(a, (item, index) => same(item, b[index])).every(Boolean);
  const left = entriesWithValues(a);
  const right = new Map(entriesWithValues(b));
  return left.length === right.size && left.every(([key, value]) => right.has(key) && same(value, right.get(key)));
}

function outcomeOf(run) {
  if (typeof run !== 'function') throw new TypeError(`${format(run)} is not a function, so toThrow cannot call it`);
  try {
    run();
    return { threw: false };
  } catch (thrown) {
    return { threw: true, thrown };
  }
}

const textOf = (thrown) => {
  const message = thrown == null ? undefined : thrown.message;
  return typeof message === 'string' ? message : `${thrown}`;
};

const CHECKS = {
  toBe: (actual, expected) => [Object.is(actual, expected), format(actual), `be ${format(expected)}`],
  toEqual: (actual, expected) => [same(actual, expected), format(actual), `equal ${format(expected)}`],
  toThrow: (actual, expected) => {
    const { threw, thrown } = outcomeOf(actual);
    if (expected === undefined) return [threw, 'the function', 'throw'];
    if (typeof expected === 'string') return [threw && textOf(thrown).includes(expected), 'the function', `throw ${format(expected)}`];
    return [threw && thrown instanceof expected, 'the function', `throw ${expected.name}`];
  },
};

function build(actual, negated) {
  return Object.fromEntries(
    Object.entries(CHECKS).map(([name, run]) => [
      name,
      (expected) => {
        const [holds, subject, words] = run(actual, expected);
        if (holds !== negated) return;
        const error = new Error(`Expected ${subject} ${negated ? 'not to' : 'to'} ${words}`);
        error.name = 'AssertionError';
        throw error;
      },
    ]),
  );
}

export default function check(actual) {
  return Object.assign(build(actual, false), { not: build(actual, true) });
}
