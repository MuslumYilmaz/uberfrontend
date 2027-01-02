// Wrong: when a check throws at once, nobody listens to its clock, and the clock rejects later.
// Fails: a wait that ends after its check changes nothing

function createChecks({ wait, limitMs }) {
  const list = [];
  let open = [{ prepares: [] }];
  const names = [];

  function group(name, fn) {
    const outside = open;
    open = [...outside, { prepares: [] }];
    names.push(name);
    fn();
    names.pop();
    open = outside;
  }

  function check(name, fn) {
    list.push({ name: [...names, name].join(' > '), groups: open, fn });
  }

  function prepare(fn) {
    open[open.length - 1].prepares.push(fn);
  }

  async function run() {
    const checks = [];
    for (const { name, groups, fn } of list) {
      const limit = wait(limitMs).then(() => {
        throw new Error(`took longer than ${limitMs} ms`);
      });
      try {
        const steps = [...groups.flatMap((g) => g.prepares), fn];
        for (const step of steps) {
          // When step() throws here, Promise.race never gets to see limit.
          await Promise.race([step(), limit]);
        }
        checks.push({ name, ok: true, message: '' });
      } catch (error) {
        checks.push({ name, ok: false, message: error instanceof Error ? error.message : String(error) });
      }
    }
    const passed = checks.filter((c) => c.ok).length;
    return { passed, failed: checks.length - passed, checks };
  }

  return { group, check, prepare, run };
}

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Date);

function show(v) {
  if (typeof v === 'string') return JSON.stringify(v);
  if (Object.is(v, -0)) return '-0';
  if (Array.isArray(v)) return 'an array';
  if (v instanceof Date) return v.toISOString();
  return isObject(v) ? 'an object' : String(v);
}

function compare(actual, expected, path) {
  const arrays = Array.isArray(actual) && Array.isArray(expected);
  if (!arrays && !(isObject(actual) && isObject(expected))) {
    if (actual instanceof Date && expected instanceof Date && actual.getTime() === expected.getTime()) return;
    if (Object.is(actual, expected)) return;
    throw new Error(`${path} is ${show(actual)}, not ${show(expected)}`);
  }
  for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const next = arrays ? `${path}[${key}]` : `${path}.${key}`;
    if (!own(actual, key)) throw new Error(`${next} is missing, not ${show(expected[key])}`);
    if (!own(expected, key)) throw new Error(`${next} is ${show(actual[key])}, not missing`);
    compare(actual[key], expected[key], next);
  }
}

function same(actual, expected) {
  compare(actual, expected, 'value');
}

const testLibrary = { createChecks, same };
export default testLibrary;
