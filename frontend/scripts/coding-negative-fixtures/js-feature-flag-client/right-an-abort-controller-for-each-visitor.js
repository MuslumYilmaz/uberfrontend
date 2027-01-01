// Right: an AbortController for each visitor, objects without a prototype, and no async function.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = Object.create(null);
  let visitor = new AbortController();
  let values = null;
  let waiting = null; // { promise } while a request is on its way
  let quietUntil = 0;
  const own = (object, name) => (object && typeof Object.getOwnPropertyDescriptor(object, name)?.value === 'boolean' ? object[name] : undefined);
  function start() {
    const { signal } = visitor;
    const begin = now();
    const done = (length, answer) => {
      if (!signal.aborted) {
        waiting = null;
        quietUntil = begin + length;
        if (answer) values = answer;
      }
      return answer;
    };
    waiting = load().then((answer) => done(maxAge, { ...answer }), () => done(retryAfter, null));
  }
  return {
    isOn(name, { otherwise = false } = {}) {
      return new Promise((resolve) => {
        const mine = own(local, name);
        if (mine !== undefined) return resolve(mine);
        if (waiting === null && quietUntil <= now()) start();
        if (values) return resolve(own(values, name) ?? otherwise);
        if (waiting) return resolve(waiting.then((answer) => own(answer, name) ?? otherwise));
        return resolve(otherwise);
      });
    },
    setLocal(name, value) { local[name] = value; },
    clearLocal(name) { delete local[name]; },
    forget() {
      visitor.abort();
      visitor = new AbortController();
      values = waiting = null;
      quietUntil = 0;
    },
  };
}

export default createFlags;
