// Right: a class whose not getter returns a new, inverted instance each time, an AssertionError subclass, and deep equality with an explicit stack instead of recursion.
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

class AssertionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AssertionError';
  }
}

function plain(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

function equal(left, right) {
  const pending = [[left, right]];
  while (pending.length > 0) {
    const [a, b] = pending.pop();
    if (Object.is(a, b)) continue;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      a.forEach((_, index) => pending.push([a[index], b[index]]));
      for (let index = 0; index < a.length; index += 1) if (!(index in a)) pending.push([undefined, b[index]]);
      continue;
    }
    if (!plain(a) || !plain(b)) return false;
    const aKeys = Object.keys(a).filter((key) => a[key] !== undefined);
    const bKeys = new Set(Object.keys(b).filter((key) => b[key] !== undefined));
    if (aKeys.length !== bKeys.size) return false;
    for (const key of aKeys) {
      if (!bKeys.has(key)) return false;
      pending.push([a[key], b[key]]);
    }
  }
  return true;
}

class Matchers {
  #actual;
  #negated;

  constructor(actual, negated) {
    this.#actual = actual;
    this.#negated = negated;
  }

  get not() {
    return new Matchers(this.#actual, !this.#negated);
  }

  #report(holds, words) {
    if (holds !== this.#negated) return undefined;
    throw new AssertionError(`Expected ${words[0]} ${this.#negated ? 'not ' : ''}to ${words[1]}`);
  }

  toBe(expected) {
    return this.#report(Object.is(this.#actual, expected), [format(this.#actual), `be ${format(expected)}`]);
  }

  toEqual(expected) {
    return this.#report(equal(this.#actual, expected), [format(this.#actual), `equal ${format(expected)}`]);
  }

  toThrow(expected) {
    const run = this.#actual;
    if (typeof run !== 'function') throw new TypeError('toThrow expects a function');
    const outcome = { threw: false, value: undefined };
    try {
      run();
    } catch (value) {
      outcome.threw = true;
      outcome.value = value;
    }
    let holds = outcome.threw;
    let suffix = '';
    if (typeof expected === 'function') {
      holds = holds && outcome.value instanceof expected;
      suffix = ` ${expected.name}`;
    } else if (typeof expected === 'string') {
      const message = outcome.value != null && typeof outcome.value.message === 'string' ? outcome.value.message : String(outcome.value);
      holds = holds && message.indexOf(expected) !== -1;
      suffix = ` ${format(expected)}`;
    }
    return this.#report(holds, ['the function', `throw${suffix}`]);
  }
}

export default function check(actual) {
  return new Matchers(actual, false);
}
