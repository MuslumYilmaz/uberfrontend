// Wrong: switches a mark between 0 and 1, so the second forget gives the first request its place back.
// Fails: forget can come several times, also in the same millisecond
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;
  let session = 0;

  const startRequest = () => {
    const startedAt = now();
    const mySession = session;
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (mySession === session) {
          answer = values;
          nextAt = startedAt + maxAge;
          open = null;
        }
        return values;
      },
      () => {
        if (mySession === session) {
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
      session = session === 0 ? 1 : 0;
    },
  };
}

export default createFlags;
