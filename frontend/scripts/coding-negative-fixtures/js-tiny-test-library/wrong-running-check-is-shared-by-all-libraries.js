// Wrong: keeps the running check in one variable for all libraries.
// Fails: every call of createChecks begins with nothing

// Wrong: all libraries share this variable.
let active = null;

function createChecks({ wait, limitMs }) {
  const list = [];
  let chain = [{ name: null, prepares: [] }];

  const group = (name, fn) => {
    const before = chain;
    chain = [...before, { name, prepares: [] }];
    fn();
    chain = before;
  };
  const check = (name, fn) => {
    list.push({ name: [...chain.slice(1).map((g) => g.name), name].join(' > '), chain, fn });
  };
  const prepare = (fn) => {
    chain[chain.length - 1].prepares.push(fn);
  };

  const runCheck = ({ name, chain: groups, fn }) =>
    new Promise((resolve) => {
      const token = {};
      active = token;
      const end = (ok, message) => {
        if (active !== token) return;
        active = null;
        resolve({ name, ok, message });
      };
      wait(limitMs).then(() => end(false, `took longer than ${limitMs} ms`));
      const steps = async () => {
        for (const step of [...groups.flatMap((g) => g.prepares), fn]) await step();
      };
      steps().then(
        () => end(true, ''),
        (thrown) => end(false, thrown instanceof Error ? thrown.message : String(thrown)),
      );
    });

  async function run() {
    const checks = [];
    for (const entry of list) checks.push(await runCheck(entry));
    const passed = checks.filter((c) => c.ok).length;
    return { passed, failed: checks.length - passed, checks };
  }

  return { group, check, prepare, run };
}

function show(v) {
  if (typeof v === 'string') return JSON.stringify(v);
  if (Object.is(v, -0)) return '-0';
  if (Array.isArray(v)) return 'an array';
  if (v instanceof Date) return v.toISOString();
  return v !== null && typeof v === 'object' ? 'an object' : String(v);
}

function same(actual, expected, path = 'value') {
  const a = show(actual);
  const e = show(expected);
  if (a !== e) throw new Error(`${path} is ${a}, not ${e}`);
  if (a !== 'an array' && a !== 'an object') return;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const next = a === 'an array' ? `${path}[${key}]` : `${path}.${key}`;
    if (!own(actual, key)) throw new Error(`${next} is missing, not ${show(expected[key])}`);
    if (!own(expected, key)) throw new Error(`${next} is ${show(actual[key])}, not missing`);
    same(actual[key], expected[key], next);
  }
}

const testLibrary = { createChecks, same };
export default testLibrary;
