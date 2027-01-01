// Wrong: keeps the older answer when the new one needed longer than maxAge.
// Fails: an answer that took longer than maxAge is still used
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
          // Too late? Then only when there is nothing better.
          if (answer === null || now() - startedAt < maxAge) answer = values;
          nextAt = startedAt + maxAge;
          open = null;
        }
        return values;
      },
      () => {
        if (open === mine) {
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
