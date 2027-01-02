// Right: a loop with an index for arrays, two loops for objects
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
      await Promise.race([runSteps(entry), limit]);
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

const isDate = (value) => value instanceof Date;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && !isDate(value);
function show(value) {
  if (Array.isArray(value)) return 'an array';
  if (isDate(value)) return value.toISOString();
  if (isObject(value)) return 'an object';
  if (Object.is(value, -0)) return '-0';
  return typeof value === 'string' ? JSON.stringify(value) : String(value);
}
const fail = (path, left, right) => {
  throw new Error(`${path} is ${left}, not ${right}`);
};
function compare(actual, expected, path) {
  if (Array.isArray(actual) && Array.isArray(expected)) {
    for (let index = 0; index < Math.max(actual.length, expected.length); index += 1) {
      const next = `${path}[${index}]`;
      if (index >= actual.length) fail(next, 'missing', show(expected[index]));
      if (index >= expected.length) fail(next, show(actual[index]), 'missing');
      compare(actual[index], expected[index], next);
    }
  } else if (isObject(actual) && isObject(expected)) {
    for (const key of Object.keys(expected)) {
      if (!Object.hasOwn(actual, key)) fail(`${path}.${key}`, 'missing', show(expected[key]));
      compare(actual[key], expected[key], `${path}.${key}`);
    }
    for (const key of Object.keys(actual)) {
      if (!Object.hasOwn(expected, key)) fail(`${path}.${key}`, show(actual[key]), 'missing');
    }
  } else if (isDate(actual) && isDate(expected)) {
    if (Number(actual) !== Number(expected)) fail(path, show(actual), show(expected));
  } else if (!Object.is(actual, expected)) {
    fail(path, show(actual), show(expected));
  }
}
const same = (actual, expected) => compare(actual, expected, 'value');

const testLibrary = { createChecks, same };
export default testLibrary;
