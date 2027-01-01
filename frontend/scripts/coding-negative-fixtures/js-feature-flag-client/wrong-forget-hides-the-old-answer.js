// Wrong: forget only says that the next call has to wait, and the old values come back after a failure.
// Fails: a new request that fails after forget starts its own pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let mustWait = true;
  let open = null;
  let nextAt = 0;

  const startRequest = () => {
    const startedAt = now();
    const mine = { done: null };
    mine.done = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (open === mine) {
          answer = values;
          mustWait = false;
          nextAt = startedAt + maxAge;
          open = null;
        }
        return values;
      },
      () => {
        if (open === mine) {
          nextAt = startedAt + retryAfter;
          open = null;
          return answer; // the best that we have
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
      let values = answer;
      if (mustWait && open) values = await open.done;
      return values?.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      // The next call has to wait for a new answer.
      mustWait = true;
      open = null;
      nextAt = 0;
    },
  };
}

export default createFlags;
