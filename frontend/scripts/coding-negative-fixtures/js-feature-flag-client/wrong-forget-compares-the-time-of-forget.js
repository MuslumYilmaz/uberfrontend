// Wrong: takes a request for a new one when it did not start before the time of forget.
// Fails: forget can come several times, also in the same millisecond
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;
  let forgottenAt = -1;

  const startRequest = () => {
    const startedAt = now();
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (startedAt >= forgottenAt) {
          answer = values;
          nextAt = startedAt + maxAge;
          open = null;
        }
        return values;
      },
      () => {
        if (startedAt >= forgottenAt) {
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
      forgottenAt = now();
    },
  };
}

export default createFlags;
