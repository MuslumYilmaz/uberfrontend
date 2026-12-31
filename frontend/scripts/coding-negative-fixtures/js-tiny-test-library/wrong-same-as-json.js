// Wrong: compares two JSON texts and has no path
// Fails: says nothing when the two values are the same
// Fails: writes both values when they are different
// Fails: knows NaN and negative zero
// Fails: names the path of the difference
// Fails: a missing key is not the same as undefined
// Fails: an item that is missing at the end of an array
// Fails: looks only for keys that the object itself has
// Fails: an array, an object, null and a date are four different things
// Fails: two dates are the same when they stand for the same moment
// Fails: names only the first difference
// Fails: its message gets into the report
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

function same(actual, expected) {
  const [left, right] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (left !== right) throw new Error(`value is ${left}, not ${right}`);
}

const testLibrary = { createChecks, same };
export default testLibrary;
