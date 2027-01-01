// Wrong: opens a group in a promise, so the file goes on before the group is read
// Fails: a group runs its function at once, and a check waits for run
// Fails: prepare runs before each check, from the outermost group to the innermost
// Fails: prepare does not run for a check outside of its group
// Fails: prepare can stand below the check
// Fails: a prepare function that fails also fails the check, and the rest does not start
const textOf = (thrown) => (thrown instanceof Error ? thrown.message : String(thrown));

function createChecks({ wait, limitMs }) {
  const root = { prepares: [], items: [] };
  let current = root;
  let opened = Promise.resolve();
  const group = (name, fn) => {
    const outer = current;
    current = { name, prepares: [], items: [] };
    outer.items.push(current);
    const own = current;
    current = outer;
    opened = opened.then(() => {
      current = own;
      fn();
      current = outer;
    });
  };
  const check = (name, fn) => current.items.push({ name, fn });
  const prepare = (fn) => current.prepares.push(fn);
  const runCheck = async (name, steps) => {
    const runSteps = async () => {
      for (const step of steps) await step();
    };
    const limit = wait(limitMs).then(() => {
      throw new Error(`took longer than ${limitMs} ms`);
    });
    try {
      await Promise.race([runSteps(), limit]);
      return { name, ok: true, message: '' };
    } catch (thrown) {
      return { name, ok: false, message: textOf(thrown) };
    }
  };
  const walk = async (node, names, prepares, checks) => {
    const steps = [...prepares, ...node.prepares];
    for (const item of node.items) {
      const path = [...names, item.name];
      if (item.items) await walk(item, path, steps, checks);
      else checks.push(await runCheck(path.join(' > '), [...steps, item.fn]));
    }
    return checks;
  };
  const run = async () => {
    await opened;
    const checks = await walk(root, [], [], []);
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
