// Wrong: forget does not end the pause when there is an old answer
// Fails: forget ends the pause after a failure
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let loadedAt = 0;
  let pauseUntil = -Infinity;
  let open = null;

  const start = () => {
    const startedAt = now();
    const mine = {};
    mine.values = load().then(
      (result) => {
        const values = new Map(Object.entries(result));
        if (open === mine) {
          open = null;
          answer = values;
          loadedAt = startedAt;
        }
        return values;
      },
      () => {
        if (open === mine) {
          open = null;
          pauseUntil = startedAt + retryAfter;
        }
        return new Map();
      },
    );
    return mine;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const isOld = answer === null || now() - loadedAt >= maxAge;
      if (isOld && open === null && now() >= pauseUntil) open = start();
      const values = answer ?? (open ? await open.values : new Map());
      return values.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      // Only a client without an answer is treated as waiting out a failure.
      if (answer === null) pauseUntil = -Infinity;
      answer = null;
      open = null;
    },
  };
}

export default createFlags;
