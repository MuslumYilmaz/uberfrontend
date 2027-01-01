// Wrong: finally makes a second promise, and nobody handles its rejection.
// Fails: only isOn calls load, and nothing happens by itself
// Fails: every call that waits gets its own otherwise
// Fails: load is not called again before the pause is over
// Fails: the pause counts from the call of load, and not from the failure
// Fails: an older answer stays when a new request fails
// Fails: every failure starts a new pause, and a good answer ends it
// Fails: the pause can be longer than maxAge
// Fails: a request that fails in the background is no error for the program
// Fails: a local value stays after a new answer, a failure and forget
// Fails: forget ends the pause after a failure
// Fails: an older request that fails first starts no pause
// Fails: an older request that fails last starts no pause
// Fails: an older request that fails starts no pause, also without a newer request
// Fails: a new request that fails after forget starts its own pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let open = null;
  let nextAt = 0;

  const startRequest = () => {
    const startedAt = now();
    const mine = load();
    open = mine;
    mine.then((flags) => {
      if (open !== mine) return;
      answer = new Map(Object.entries(flags));
      nextAt = startedAt + maxAge;
    }, () => {
      if (open === mine) nextAt = startedAt + retryAfter;
    });
    mine.finally(() => {
      if (open === mine) open = null;
    });
  };
  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      if (!open && now() >= nextAt) startRequest();
      if (answer) return answer.get(name) ?? otherwise;
      if (!open) return otherwise;
      try {
        return new Map(Object.entries(await open)).get(name) ?? otherwise;
      } catch {
        return otherwise;
      }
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
