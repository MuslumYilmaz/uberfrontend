// Wrong: after a failure, it does not ask if the next request is already on its way.
// Fails: load is not called again before the pause is over
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;
  let failed = false;
  let startedLast = 0;

  const startRequest = () => {
    const startedAt = now();
    startedLast = startedAt;
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (open === mine) {
          answer = values;
          failed = false;
          open = null;
        }
        return values;
      },
      () => {
        if (open === mine) {
          failed = true;
          open = null;
        }
        return null;
      },
    );
    open = mine;
  };
  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const age = now() - startedLast;
      if (failed ? age >= retryAfter : !open && (!answer || age >= maxAge)) startRequest();
      const values = answer ?? (open ? await open : null);
      return values?.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      answer = null;
      open = null;
      nextAt = 0;
      failed = false;
      startedLast = null;
    },
  };
}

export default createFlags;
