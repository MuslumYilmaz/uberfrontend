// Right: only then, no async function: the run is one long chain of promises
const textOf = (thrown) => (thrown instanceof Error ? thrown.message : String(thrown));

function createChecks({ wait, limitMs }) {
  const checks = [];
  const path = [];
  const levels = [[]];
  return {
    group(name, fn) {
      path.push(name);
      levels.push([]);
      fn();
      levels.pop();
      path.pop();
    },
    check(name, fn) {
      checks.push({ name: [...path, name].join(' > '), levels: [...levels], fn });
    },
    prepare(fn) {
      levels[levels.length - 1].push(fn);
    },
    run() {
      const report = { passed: 0, failed: 0, checks: [] };
      const add = (name, ok, message) => {
        report.checks.push({ name, ok, message });
        if (ok) report.passed += 1;
        else report.failed += 1;
      };
      const runOne = (entry) => {
        const steps = [...entry.levels.flat(), entry.fn];
        const work = steps.reduce((before, step) => before.then(() => step()), Promise.resolve());
        const late = wait(limitMs).then(() => Promise.reject(new Error(`took longer than ${limitMs} ms`)));
        return Promise.race([work, late]).then(
          () => add(entry.name, true, ''),
          (thrown) => add(entry.name, false, textOf(thrown)),
        );
      };
      return checks.reduce((before, entry) => before.then(() => runOne(entry)), Promise.resolve()).then(() => report);
    },
  };
}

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
