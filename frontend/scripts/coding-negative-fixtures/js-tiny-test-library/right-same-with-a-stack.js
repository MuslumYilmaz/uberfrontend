// Right: no recursion: a list of pairs that still have to be compared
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

const GONE = {};
const show = (value) => {
  if (value === GONE) return 'missing';
  if (value === null || value === undefined) return `${value}`;
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return 'an array';
  if (Object.prototype.toString.call(value) === '[object Date]') return value.toISOString();
  if (typeof value === 'object') return 'an object';
  return value === 0 && 1 / value < 0 ? '-0' : `${value}`;
};
const get = (value, key) => (Object.keys(value).includes(key) ? value[key] : GONE);

function same(actual, expected) {
  const todo = [['value', actual, expected]];
  while (todo.length > 0) {
    const [path, left, right] = todo.pop();
    if (show(left) !== show(right)) throw new Error(`${path} is ${show(left)}, not ${show(right)}`);
    if (show(right) !== 'an array' && show(right) !== 'an object') continue;
    const keys = Object.keys(right).concat(Object.keys(left).filter((key) => get(right, key) === GONE));
    // The last pair is taken first, so the keys go in backwards.
    for (const key of keys.reverse()) {
      todo.push([Array.isArray(right) ? `${path}[${key}]` : `${path}.${key}`, get(left, key), get(right, key)]);
    }
  }
}

const testLibrary = { createChecks, same };
export default testLibrary;
