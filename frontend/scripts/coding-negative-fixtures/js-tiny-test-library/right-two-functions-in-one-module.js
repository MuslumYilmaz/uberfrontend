// Right: reads the checks with a generator, and the limit is an object that is compared
const textOf = (thrown) => (thrown instanceof Error ? thrown.message : String(thrown));

const LATE = {};
function createChecks({ wait, limitMs }) {
  const root = { name: null, prepares: [], items: [] };
  const open = [root];
  const nearest = () => open[open.length - 1];
  function* all(node, names = [], prepares = []) {
    const steps = prepares.concat(node.prepares);
    for (const item of node.items) {
      if (item.items) yield* all(item, names.concat(item.name), steps);
      else yield { name: names.concat(item.name).join(' > '), steps: steps.concat(item.fn) };
    }
  }
  const outcome = async (steps) => {
    try {
      for (const step of steps) await step();
      return { ok: true, message: '' };
    } catch (thrown) {
      return { ok: false, message: textOf(thrown) };
    }
  };
  return {
    group(name, fn) {
      const own = { name, prepares: [], items: [] };
      nearest().items.push(own);
      open.push(own);
      try {
        fn();
      } finally {
        open.pop();
      }
    },
    check: (name, fn) => void nearest().items.push({ name, fn }),
    prepare: (fn) => void nearest().prepares.push(fn),
    async run() {
      const checks = [];
      for (const { name, steps } of all(root)) {
        const first = await Promise.race([wait(limitMs).then(() => LATE), outcome(steps)]);
        checks.push({ name, ...(first === LATE ? { ok: false, message: `took longer than ${limitMs} ms` } : first) });
      }
      const count = (wanted) => checks.filter(({ ok }) => ok === wanted).length;
      return { passed: count(true), failed: count(false), checks };
    },
  };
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
