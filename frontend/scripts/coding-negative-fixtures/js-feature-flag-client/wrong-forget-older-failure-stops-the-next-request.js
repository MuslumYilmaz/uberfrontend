// Wrong: the failure of an older request still makes a pause when there is a newer request.
// Fails: an older request that fails last starts no pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null; // { values, startedAt }
  let open = null;
  let pausedUntil = 0;

  const ask = () => {
    const startedAt = now();
    const mine = load().then(
      (flags) => {
        const values = new Map(Object.entries(flags));
        if (open === mine) {
          answer = { values, startedAt };
          open = null;
        }
        return values;
      },
      () => {
        if (open === mine) open = null;
        else if (open === null && answer === null) return null; // forget was called, and nothing is there yet
        pausedUntil = startedAt + retryAfter;
        return null;
      },
    );
    return mine;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const isFresh = answer !== null && now() - answer.startedAt < maxAge;
      if (!open && !isFresh && now() >= pausedUntil) open = ask();
      const values = answer ? answer.values : await open;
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
      pausedUntil = 0;
    },
  };
}

export default createFlags;
