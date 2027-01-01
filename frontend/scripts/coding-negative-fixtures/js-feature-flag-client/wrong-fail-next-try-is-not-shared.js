// Wrong: every call after the pause starts a request of its own.
// Fails: load is not called again before the pause is over
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let server = { answer: null, open: null, nextAt: 0, failed: false };

  const ask = async (mine) => {
    const startedAt = now();
    try {
      mine.answer = new Map(Object.entries(await load()));
      mine.nextAt = startedAt + maxAge;
      mine.failed = false;
    } catch {
      mine.nextAt = startedAt + retryAfter;
      mine.failed = true;
    }
    mine.open = null;
    return mine.answer;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const mine = server;
      if (mine.failed && !mine.answer) {
        // There was never a good answer: wait for the pause, then try again.
        if (now() < mine.nextAt) return otherwise;
        return (await ask(mine))?.get(name) ?? otherwise;
      }
      if (!mine.open && now() >= mine.nextAt) mine.open = ask(mine);
      const values = mine.answer ?? (await mine.open);
      return values?.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      server = { answer: null, open: null, nextAt: 0, failed: false };
    },
  };
}

export default createFlags;
