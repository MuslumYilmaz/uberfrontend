// Wrong: uses the text missing for a missing key, so a value with this text looks the same
// Fails: a missing key is not the same as undefined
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

const show = (value) => {
  if (value === 'missing') return value;
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return 'an array';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object' && value !== null) return 'an object';
  return Object.is(value, -0) ? '-0' : String(value);
};
const read = (value, key) => (Object.hasOwn(value, key) ? value[key] : 'missing');

function same(actual, expected, path = 'value') {
  const text = show(actual);
  if (text !== show(expected)) throw new Error(`${path} is ${text}, not ${show(expected)}`);
  if (text !== 'an array' && text !== 'an object') return;
  for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    same(read(actual, key), read(expected, key), text === 'an array' ? `${path}[${key}]` : `${path}.${key}`);
  }
}

const testLibrary = { createChecks, same };
export default testLibrary;
