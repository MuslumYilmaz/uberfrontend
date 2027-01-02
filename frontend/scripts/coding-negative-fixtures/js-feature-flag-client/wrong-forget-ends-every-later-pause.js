// Wrong: has no pause any more after the first forget.
// Fails: a new request that fails after forget starts its own pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;
  let visitor = 0;
  const first = visitor;

  const startRequest = () => {
    const startedAt = now();
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (open === mine) {
          answer = values;
          nextAt = startedAt + maxAge;
          open = null;
        }
        return values;
      },
      () => {
        if (open === mine) {
          if (visitor === first) nextAt = startedAt + retryAfter;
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
      if (!open && now() >= nextAt) startRequest();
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
      visitor += 1;
    },
  };
}

export default createFlags;
