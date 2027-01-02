// Right: a class for a group and a class for the library, with functions that are bound to it
class Group {
  constructor(name, parent) {
    this.name = name;
    this.parent = parent;
    this.prepares = [];
  }
  fullName(name) {
    return this.parent ? this.parent.fullName(`${this.name} > ${name}`) : name;
  }
  steps() {
    return this.parent ? [...this.parent.steps(), ...this.prepares] : [...this.prepares];
  }
}

class Checks {
  constructor({ wait, limitMs }) {
    this.wait = wait;
    this.limitMs = limitMs;
    this.current = new Group('', null);
    this.entries = [];
  }
  group = (name, fn) => {
    this.current = new Group(name, this.current);
    fn();
    this.current = this.current.parent;
  };
  check = (name, fn) => {
    this.entries.push({ name: this.current.fullName(name), group: this.current, fn });
  };
  prepare = (fn) => {
    this.current.prepares.push(fn);
  };
  run = async () => {
    const checks = [];
    for (const { name, group, fn } of this.entries) {
      let over = false;
      const message = await Promise.race([
        this.wait(this.limitMs).then(() => {
          over = true;
          return `took longer than ${this.limitMs} ms`;
        }),
        (async () => {
          try {
            for (const step of [...group.steps(), fn]) {
              if (over) return null;
              await step();
            }
            return null;
          } catch (thrown) {
            return thrown instanceof Error ? thrown.message : `${thrown}`;
          }
        })(),
      ]);
      checks.push({ name, ok: message === null, message: message ?? '' });
    }
    const failed = checks.filter((entry) => !entry.ok).length;
    return { passed: checks.length - failed, failed, checks };
  };
}

const createChecks = (options) => new Checks(options);

const kindOf = (value) => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'date';
  return typeof value;
};
const show = (value) => {
  const kind = kindOf(value);
  if (kind === 'string') return JSON.stringify(value);
  if (kind === 'array') return 'an array';
  if (kind === 'object') return 'an object';
  if (kind === 'date') return value.toISOString();
  return Object.is(value, -0) ? '-0' : String(value);
};
const has = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isEqual = (kind, a, b) => (kind === 'date' ? a.getTime() === b.getTime() : Object.is(a, b));

function same(actual, expected, path = 'value') {
  const kind = kindOf(actual);
  const nested = kind === 'array' || kind === 'object';
  if (kind !== kindOf(expected) || (!nested && !isEqual(kind, actual, expected))) {
    throw new Error(`${path} is ${show(actual)}, not ${show(expected)}`);
  }
  if (!nested) return;
  const keys = [...Object.keys(expected), ...Object.keys(actual).filter((key) => !has(expected, key))];
  for (const key of keys) {
    const next = kind === 'array' ? `${path}[${key}]` : `${path}.${key}`;
    if (!has(actual, key)) throw new Error(`${next} is missing, not ${show(expected[key])}`);
    if (!has(expected, key)) throw new Error(`${next} is ${show(actual[key])}, not missing`);
    same(actual[key], expected[key], next);
  }
}

const testLibrary = { createChecks, same };
export default testLibrary;
