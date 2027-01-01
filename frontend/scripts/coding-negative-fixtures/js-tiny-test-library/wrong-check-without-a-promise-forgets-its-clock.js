// Wrong: when a check returns no promise, nobody listens to its clock, and the clock rejects later.
// Fails: a wait that ends after its check changes nothing

function createChecks({ wait, limitMs }) {
  const list = [];
  let open = [{ name: '', prepares: [] }];

  function group(name, fn) {
    const before = open;
    open = [...before, { name, prepares: [] }];
    fn();
    open = before;
  }
  function check(name, fn) {
    list.push({ name: [...open.slice(1).map((g) => g.name), name].join(' > '), fn, groups: open });
  }
  function prepare(fn) {
    open[open.length - 1].prepares.push(fn);
  }

  async function runOne({ name, fn, groups }) {
    const limit = wait(limitMs).then(() => {
      throw new Error(`took longer than ${limitMs} ms`);
    });
    const prepares = groups.flatMap((g) => g.prepares);
    try {
      if (prepares.length === 0) {
        const value = fn();
        if (value && typeof value.then === 'function') await Promise.race([value, limit]);
      } else {
        const work = async () => {
          for (const step of prepares) await step();
          await fn();
        };
        await Promise.race([work(), limit]);
      }
      return { name, ok: true, message: '' };
    } catch (e) {
      return { name, ok: false, message: e instanceof Error ? e.message : String(e) };
    }
  }

  async function run() {
    const checks = [];
    for (const entry of list) checks.push(await runOne(entry));
    const passed = checks.filter((c) => c.ok).length;
    return { passed, failed: checks.length - passed, checks };
  }

  return { group, check, prepare, run };
}

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const kind = (v) =>
  Array.isArray(v) ? 'array' : v instanceof Date ? 'date' : v !== null && typeof v === 'object' ? 'object' : 'single';

function show(v) {
  if (kind(v) === 'array') return 'an array';
  if (kind(v) === 'object') return 'an object';
  if (kind(v) === 'date') return v.toISOString();
  if (typeof v === 'string') return JSON.stringify(v);
  return Object.is(v, -0) ? '-0' : String(v);
}

function same(actual, expected, path = 'value') {
  const k = kind(actual);
  if (k === kind(expected) && (k === 'array' || k === 'object')) {
    for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
      const next = k === 'array' ? `${path}[${key}]` : `${path}.${key}`;
      if (!own(actual, key)) throw new Error(`${next} is missing, not ${show(expected[key])}`);
      if (!own(expected, key)) throw new Error(`${next} is ${show(actual[key])}, not missing`);
      same(actual[key], expected[key], next);
    }
    return;
  }
  const equal = k === 'date' && kind(expected) === 'date' ? actual.getTime() === expected.getTime() : Object.is(actual, expected);
  if (!equal) throw new Error(`${path} is ${show(actual)}, not ${show(expected)}`);
}

const testLibrary = { createChecks, same };
export default testLibrary;
