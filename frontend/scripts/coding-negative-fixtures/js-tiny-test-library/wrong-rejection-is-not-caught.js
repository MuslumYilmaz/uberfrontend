// Wrong: handles a function that throws, but not a promise that rejects
// Fails: a check whose promise rejects fails, and the others still run
// Fails: the message of a thrown value that is not an error
// Fails: the limit is for the prepare functions and the check together
// Fails: a wait that ends after its check changes nothing
const textOf = (thrown) => (thrown instanceof Error ? thrown.message : String(thrown));

function createChecks({ wait, limitMs }) {
  const list = [];
  let open = [{ name: '', prepares: [] }];
  const group = (name, fn) => {
    const outside = open;
    open = [...outside, { name, prepares: [] }];
    fn();
    open = outside;
  };
  const check = (name, fn) => {
    const path = [...open.slice(1).map((entry) => entry.name), name].join(' > ');
    list.push({ name: path, groups: open, fn });
  };
  const prepare = (fn) => {
    open[open.length - 1].prepares.push(fn);
  };
  const runSteps = async ({ groups, fn }) => {
    for (const step of groups.flatMap((entry) => entry.prepares)) await step();
    await fn();
  };
  const runCheck = async (entry) => {
    const limit = wait(limitMs).then(() => {
      throw new Error(`took longer than ${limitMs} ms`);
    });
    try {
      const { groups, fn } = entry;
      for (const step of groups.flatMap((one) => one.prepares)) await step();
      const result = fn();
      if (result instanceof Promise) await Promise.race([result.catch(() => {}), limit]);
      return { name: entry.name, ok: true, message: '' };
    } catch (thrown) {
      return { name: entry.name, ok: false, message: textOf(thrown) };
    }
  };
  const run = async () => {
    const checks = [];
    for (const entry of list) checks.push(await runCheck(entry));
    const passed = checks.filter((result) => result.ok).length;
    return { passed, failed: checks.length - passed, checks };
  };
  return { group, check, prepare, run };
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
