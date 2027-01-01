// Wrong: every good answer ends the pause, also the answer of an older request.
// Fails: a new request that fails after forget starts its own pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let failedAt = null;
  let loadedAt = 0;

  const startRequest = () => {
    const startedAt = now();
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (open === mine) {
          answer = values;
          loadedAt = startedAt;
          open = null;
        }
        failedAt = null; // the server works again
        return values;
      },
      () => {
        if (open === mine) {
          open = null;
          failedAt = startedAt;
        }
        return null;
      },
    );
    open = mine;
  };
  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const inPause = failedAt !== null && now() - failedAt < retryAfter;
      const isFresh = answer !== null && now() - loadedAt < maxAge;
      if (!open && !inPause && !isFresh) startRequest();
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
      failedAt = null;
    },
  };
}

export default createFlags;
