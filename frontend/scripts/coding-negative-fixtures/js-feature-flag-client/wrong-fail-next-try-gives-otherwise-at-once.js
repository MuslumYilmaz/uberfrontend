// Wrong: while the next request after a failure is on its way, the other calls do not wait for it.
// Fails: load is not called again before the pause is over
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let startedAt = 0;
  let failed = false;
  let session = {};

  const ask = async () => {
    const mine = session;
    startedAt = now();
    try {
      const values = new Map(Object.entries(await load()));
      if (mine === session) {
        answer = values;
        failed = false;
        open = null;
      }
      return values;
    } catch {
      if (mine === session) {
        failed = true;
        open = null;
      }
      return new Map();
    }
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      // The pause after a failure: no request, and nobody waits.
      if (failed && now() - startedAt < retryAfter) return answer?.get(name) ?? otherwise;
      if (!open && (failed || !answer || now() - startedAt >= maxAge)) open = ask();
      const values = answer ?? (await open);
      return values.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      session = {};
      answer = null;
      open = null;
      failed = false;
    },
  };
}

export default createFlags;
