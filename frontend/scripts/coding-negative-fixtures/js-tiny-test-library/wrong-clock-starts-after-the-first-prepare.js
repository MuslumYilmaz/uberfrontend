// Wrong: calls wait only when the first prepare function has already started.
// Fails: calls wait once for each check, when that check starts

function createChecks({ wait, limitMs }) {
  const list = [];
  let open = [{ name: '', prepares: [] }];

  function group(name, fn) {
    const outside = open;
    open = [...outside, { name, prepares: [] }];
    fn();
    open = outside;
  }
  function check(name, fn) {
    const names = [...open.slice(1).map((g) => g.name), name];
    list.push({ name: names.join(' > '), groups: open, fn });
  }
  function prepare(fn) {
    open[open.length - 1].prepares.push(fn);
  }

  async function runCheck({ name, groups, fn }) {
    const runSteps = async () => {
      for (const step of [...groups.flatMap((g) => g.prepares), fn]) await step();
    };
    // Wrong order: the steps start before the clock is asked for.
    const work = runSteps();
    const limit = wait(limitMs).then(() => {
      throw new Error(`took longer than ${limitMs} ms`);
    });
    try {
      await Promise.race([work, limit]);
      return { name, ok: true, message: '' };
    } catch (thrown) {
      return { name, ok: false, message: thrown instanceof Error ? thrown.message : String(thrown) };
    }
  }

  async function run() {
    const checks = [];
    for (const entry of list) checks.push(await runCheck(entry));
    const passed = checks.filter((c) => c.ok).length;
    return { passed, failed: checks.length - passed, checks };
  }

  return { group, check, prepare, run };
}

function show(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (Object.is(value, -0)) return '-0';
  if (Array.isArray(value)) return 'an array';
  if (value instanceof Date) return value.toISOString();
  return typeof value === 'object' && value !== null ? 'an object' : String(value);
}

function compare(actual, expected, path) {
  const a = show(actual);
  const e = show(expected);
  if (a !== e) throw new Error(`${path} is ${a}, not ${e}`);
  if (a !== 'an array' && a !== 'an object') return;
  for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const next = a === 'an array' ? `${path}[${key}]` : `${path}.${key}`;
    if (!Object.hasOwn(actual, key)) throw new Error(`${next} is missing, not ${show(expected[key])}`);
    if (!Object.hasOwn(expected, key)) throw new Error(`${next} is ${show(actual[key])}, not missing`);
    compare(actual[key], expected[key], next);
  }
}

function same(actual, expected) {
  compare(actual, expected, 'value');
}

export default { createChecks, same };
