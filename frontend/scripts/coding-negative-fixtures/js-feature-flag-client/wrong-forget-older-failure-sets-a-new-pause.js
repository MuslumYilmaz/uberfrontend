// Wrong: the failure of an older request changes the pause when there is no answer.
// Fails: a new request that fails after forget starts its own pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;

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
        // Without an answer, the calls may try again.
        if (open === mine || (open === null && answer === null && nextAt > 0)) {
          nextAt = startedAt + retryAfter;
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
    },
  };
}

export default createFlags;
